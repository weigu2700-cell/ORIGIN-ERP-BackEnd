package org.smart.erp.production.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import org.smart.erp.common.exception.BusinessException;
import org.smart.erp.common.sequence.BusinessNoGenerator;
import org.smart.erp.eip.dto.NotificationPublishDTO;
import org.smart.erp.eip.enums.NotificationType;
import org.smart.erp.eip.service.NotificationPublisher;
import org.smart.erp.inventory.entity.FinishWarehousing;
import org.smart.erp.inventory.enums.FinishWarehousingStatus;
import org.smart.erp.inventory.mapper.FinishWarehousingMapper;
import org.smart.erp.master.entity.Material;
import org.smart.erp.master.mapper.MaterialMapper;
import org.smart.erp.production.dto.ProductionOrderAddDto;
import org.smart.erp.production.dto.ProductionOrderPageDto;
import org.smart.erp.production.entity.ProductionDemand;
import org.smart.erp.production.entity.ProductionOrder;
import org.smart.erp.production.enums.ProductionOrderStatus;
import org.smart.erp.production.enums.ProductionStatus;
import org.smart.erp.production.mapper.ProductionDemandMapper;
import org.smart.erp.production.mapper.ProductionOrderMapper;
import org.smart.erp.production.service.BOMInternalService;
import org.smart.erp.production.service.ProductionOrderService;
import org.smart.erp.production.vo.MaterialRequirementVo;
import org.smart.erp.production.vo.ProductionOrderVo;
import org.smart.erp.purchase.dto.PurchaseDemandAddDto;
import org.smart.erp.purchase.entity.PurchaseDemand;
import org.smart.erp.purchase.enums.PurchaseDemandSourceType;
import org.smart.erp.purchase.service.PurchaseDemandService;
import org.smart.erp.purchase.service.PurchaseDemandInternalService;
import org.smart.erp.purchase.service.PurchaseOrderService;
import org.smart.erp.production.entity.ProductionPicking;
import org.smart.erp.production.enums.ProductionPickingStatus;
import org.smart.erp.production.service.ProductionPickingService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Consumer;
import java.util.stream.Collectors;

@Service
public class ProductionOrderServiceImpl
    extends ServiceImpl<ProductionOrderMapper, ProductionOrder>
    implements ProductionOrderService
{

    private final BusinessNoGenerator businessNoGenerator;
    private final ProductionDemandMapper productionDemandMapper;
    private final MaterialMapper materialMapper;
    private final BOMInternalService bomService;
    private final PurchaseDemandInternalService purchaseDemandService;
    private final PurchaseOrderService purchaseOrderService;
    private final ProductionPickingService productionPickingService;
    private final FinishWarehousingMapper finishWarehousingMapper;

    public ProductionOrderServiceImpl(
            BusinessNoGenerator businessNoGenerator,
            MaterialMapper materialMapper,
            ProductionDemandMapper productionDemandMapper,
            BOMInternalService bomService,
            PurchaseDemandInternalService purchaseDemandService,
            PurchaseOrderService purchaseOrderService,
            ProductionPickingService productionPickingService,
            FinishWarehousingMapper finishWarehousingMapper
    )
    {
        this.businessNoGenerator = businessNoGenerator;
        this.productionDemandMapper = productionDemandMapper;
        this.materialMapper = materialMapper;
        this.bomService = bomService;
        this.purchaseDemandService = purchaseDemandService;
        this.purchaseOrderService = purchaseOrderService;
        this.productionPickingService = productionPickingService;
        this.finishWarehousingMapper = finishWarehousingMapper;
    }

    @Override
    public void addProductionOrder(ProductionOrderAddDto dto) {
        if (dto.getPlannedQuantity() == null || dto.getPlannedQuantity().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException(400, "生产数量必须大于0");
        }

        Long materialId = dto.getMaterialId();
        BigDecimal plannedQuantity = dto.getPlannedQuantity();
        Long warehouseId = dto.getWarehouseId();

        // 由生产需求建单：物料与数量以需求为准
        if (dto.getProductionDemandId() != null) {
            ProductionDemand demand = productionDemandMapper.selectById(dto.getProductionDemandId());
            if (demand == null) {
                throw new BusinessException(400, "生产需求不存在");
            }
            materialId = demand.getMaterialId();
            plannedQuantity = demand.getQuantity();
            warehouseId = demand.getWarehouseId();
            if (plannedQuantity == null || plannedQuantity.compareTo(BigDecimal.ZERO) <= 0) {
                throw new BusinessException(400, "生产需求数量为空或非法");
            }
        }

        // 校验最终生效的物料存在
        if (materialId == null || materialMapper.selectById(materialId) == null) {
            throw new BusinessException(400, "生产物料不存在");
        }

        ProductionOrder order = new ProductionOrder();
        BeanUtils.copyProperties(dto, order);
        order.setMaterialId(materialId);
        order.setWarehouseId(warehouseId);
        order.setPlannedQuantity(plannedQuantity);
        order.setProductionOrderNo(businessNoGenerator.generateNo("erp:sequence:production-order:", "PO"));
        order.setStatus(ProductionOrderStatus.DRAFT);
        order.setCompletedQuantity(BigDecimal.ZERO);
        // 草稿单的计划时间/备注待排产时补全；此处给占位默认值，避免 NOT NULL 列无默认值报错
        if (order.getPlannedStartTime() == null) {
            order.setPlannedStartTime(LocalDateTime.now());
        }
        if (order.getPlannedEndTime() == null) {
            order.setPlannedEndTime(LocalDateTime.now());
        }
        if (order.getRemark() == null) {
            order.setRemark("");
        }
        save(order);
    }

    @Override
    public Page<ProductionOrderVo> pageProductionOrder(ProductionOrderPageDto dto) {

        LambdaQueryWrapper<ProductionOrder> queryWrapper =
                new LambdaQueryWrapper<ProductionOrder>()
                        .like(StringUtils.hasText(dto.getProductionOrderNo()),
                                ProductionOrder::getProductionOrderNo, dto.getProductionOrderNo())

                        .eq(Objects.nonNull(dto.getStatus()),
                                ProductionOrder::getStatus, dto.getStatus())

                        .ge(Objects.nonNull(dto.getPlannedStartTime()),
                                ProductionOrder::getPlannedStartTime, dto.getPlannedStartTime())

                        .le(Objects.nonNull(dto.getPlannedEndTime()),
                                ProductionOrder::getPlannedEndTime, dto.getPlannedEndTime())

                        .ge(Objects.nonNull(dto.getActualStartTime()),
                                ProductionOrder::getActualStartTime, dto.getActualStartTime())

                        .le(Objects.nonNull(dto.getActualEndTime()),
                                ProductionOrder::getActualEndTime, dto.getActualEndTime())

                        .orderBy(true, false, ProductionOrder::getCreateTime);

        if (StringUtils.hasText(dto.getMaterialId())) {
            queryWrapper.eq(ProductionOrder::getMaterialId, Long.valueOf(dto.getMaterialId()));
        }
        if (StringUtils.hasText(dto.getProductionDemandNo())) {
            List<Long> demandIds = productionDemandMapper.selectList(new LambdaQueryWrapper<ProductionDemand>()
                            .select(ProductionDemand::getId)
                            .eq(ProductionDemand::getDemandNo, dto.getProductionDemandNo().trim()))
                    .stream().map(ProductionDemand::getId).toList();
            if (demandIds.isEmpty()) {
                return new Page<>(dto.getPageNum(), dto.getPageSize());
            }
            queryWrapper.in(ProductionOrder::getProductionDemandId, demandIds);
        }

        Page<ProductionOrder> page = this.page(new Page<>(dto.getPageNum(), dto.getPageSize()), queryWrapper);

        Set<Long> materialIds = page.getRecords().stream()
                .map(ProductionOrder::getMaterialId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Set<Long> productionDemandIds = page.getRecords().stream()
                .map(ProductionOrder::getProductionDemandId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<Long, Material> materialMap =
                materialIds.isEmpty()
                        ? Collections.emptyMap()
                        : materialMapper
                        .selectByIds(materialIds)
                        .stream()
                        .collect(Collectors.toMap(Material::getId, m -> m));

        Map<Long, ProductionDemand> productionDemandMap =
                productionDemandIds.isEmpty()
                        ? Collections.emptyMap()
                        : productionDemandMapper
                        .selectByIds(productionDemandIds)
                        .stream()
                        .collect(Collectors.toMap(ProductionDemand::getId, p -> p));

        List<ProductionOrderVo> voList = page.getRecords().stream().map(order -> {

            ProductionOrderVo vo = new ProductionOrderVo();
            BeanUtils.copyProperties(order, vo);
            if (order.getStatus() != null) {
                vo.setStatus(order.getStatus().getCode());
            }

            Material material = materialMap.get(order.getMaterialId());
            if (material != null) {
                vo.setMaterialCode(material.getCode());
                vo.setMaterialName(material.getName());
            }
            if (Objects.nonNull(order.getProductionDemandId())) {
                ProductionDemand demand = productionDemandMap.get(order.getProductionDemandId());
                if (demand != null) {
                    vo.setProductionDemandNo(demand.getDemandNo());
                }
            }
            return vo;
        }).toList();

        Page<ProductionOrderVo> voPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        voPage.setRecords(voList);
        return voPage;
    }

    @Override
    public ProductionOrderVo DetailProductionOrder(Long id) {
        if (id == null) {
            throw new BusinessException(400, "生产单ID不能为空");
        }
        ProductionOrder order = baseMapper.selectById(id);
        if (Objects.isNull(order)) {
            throw new BusinessException(404, "生产单不存在");
        }

        ProductionOrderVo vo = new ProductionOrderVo();
        BeanUtils.copyProperties(order, vo);
        if (order.getStatus() != null) {
            vo.setStatus(order.getStatus().getCode());
        }

        Material material = materialMapper.selectById(order.getMaterialId());
        if (material != null) {
            vo.setMaterialCode(material.getCode());
            vo.setMaterialName(material.getName());
        }

        if (Objects.nonNull(order.getProductionDemandId())) {
            ProductionDemand demand = productionDemandMapper.selectById(order.getProductionDemandId());
            if (demand != null) {
                vo.setProductionDemandNo(demand.getDemandNo());
            }
        }
        return vo;
    }

    @Override
    public void startProductionOrder(Long id) {
        ProductionOrder order = getOrderOrThrow(id);
        if (order.getStatus() != ProductionOrderStatus.RELEASED) {
            throw new BusinessException(400, "生产单状态不为已下达，无法开始生产");
        }
        // 所有料品必须已领完，方可下达生产
        List<ProductionPicking> pickings = productionPickingService.list(
                new LambdaQueryWrapper<ProductionPicking>().eq(ProductionPicking::getProductionOrderId, id));
        boolean allPicked = pickings.stream()
                .allMatch(p -> p.getStatus() == ProductionPickingStatus.PICKED);
        if (!allPicked) {
            throw new BusinessException(400, "仍有料品未领完，无法下达生产");
        }
        order.setStatus(ProductionOrderStatus.IN_PROGRESS);
        order.setActualStartTime(LocalDateTime.now());
        baseMapper.updateById(order);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeProductionOrder(Long id) {
        ProductionOrder order = getOrderOrThrow(id);
        if (order.getStatus() != ProductionOrderStatus.IN_PROGRESS) {
            throw new BusinessException(400, "生产单状态不为进行中，无法完成生产");
        }
        BigDecimal warehoused = finishWarehousingMapper.selectList(
                        new LambdaQueryWrapper<FinishWarehousing>()
                                .eq(FinishWarehousing::getProductionOrderId, id)
                                .eq(FinishWarehousing::getStatus, FinishWarehousingStatus.WAREHOUSED))
                .stream().map(FinishWarehousing::getWarehousingQuantity)
                .filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (order.getPlannedQuantity() == null || warehoused.compareTo(order.getPlannedQuantity()) < 0) {
            throw new BusinessException(400, "成品累计入库数量未达到生产计划，无法完成生产订单");
        }
        transition(id, ProductionOrderStatus.IN_PROGRESS, ProductionOrderStatus.COMPLETED,
                "生产单状态不为进行中，无法完成生产",
                o -> o.setActualEndTime(LocalDateTime.now()));
        updateDemandStatus(order.getProductionDemandId(), ProductionStatus.COMPLETED);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelProductionOrder(Long id) {
        ProductionOrder order = getOrderOrThrow(id);
        transition(id, ProductionOrderStatus.DRAFT, ProductionOrderStatus.CANCELLED,
                "生产单状态不为草稿，无法取消", null);
        updateDemandStatus(order.getProductionDemandId(), ProductionStatus.CANCELLED);
    }

    private void updateDemandStatus(Long demandId, ProductionStatus status) {
        if (demandId == null) {
            return;
        }
        ProductionDemand demand = productionDemandMapper.selectById(demandId);
        if (demand != null) {
            demand.setStatus(status);
            productionDemandMapper.updateById(demand);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public List<MaterialRequirementVo> releaseProductionOrder(Long id) {
        ProductionOrder order = getOrderOrThrow(id);
        if (order.getStatus() != ProductionOrderStatus.DRAFT) {
            throw new BusinessException(400, "生产单状态不为草稿，无法下达");
        }
        order.setStatus(ProductionOrderStatus.RELEASED);
        baseMapper.updateById(order);

        // 下达时按成品 + 计划数量计算 BOM 净需求
        List<MaterialRequirementVo> requirements =
                bomService.calculateMaterialRequirementInternally(order.getMaterialId(), order.getPlannedQuantity());

        // 对每种净缺物料自动生成一张采购需求，并据此生成一张草稿采购订单
        // （有匹配的供应商时自动带出，报价和交期由采购员确认）
        String sourceNo = order.getProductionOrderNo();
        Map<Long, Long> demandIdByMaterial = new HashMap<>();
        for (MaterialRequirementVo req : requirements) {
            if (req.getShortageQuantity() == null || req.getShortageQuantity().compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }
            PurchaseDemandAddDto demandDto = new PurchaseDemandAddDto();
            demandDto.setMaterialId(req.getMaterialId());
            demandDto.setSourceType(PurchaseDemandSourceType.PRODUCTION_ORDER);
            demandDto.setSourceNo(sourceNo);
            demandDto.setPurchaseQuantity(req.getShortageQuantity());
            PurchaseDemand demand = purchaseDemandService.addPurchaseDemandInternally(demandDto);

            purchaseOrderService.addPurchaseOrderFromDemand(demand.getId());
            demandIdByMaterial.put(req.getMaterialId(), demand.getId());
        }

        // 由生产订单按 BOM 生成领料单：
        // 在库物料直接可领料，缺料物料的领料单与采购需求一一对应、待采购入库后通知
        productionPickingService.generatePickingFromOrder(order, requirements, demandIdByMaterial);

        return requirements;
    }

    /** 校验状态后执行生产单状态流转；extra 用于设置开始/结束时间等附加字段 */
    private void transition(Long id, ProductionOrderStatus expected, ProductionOrderStatus next,
                            String errorMsg, Consumer<ProductionOrder> extra) {
        ProductionOrder order = getOrderOrThrow(id);
        if (order.getStatus() != expected) {
            throw new BusinessException(400, errorMsg);
        }
        order.setStatus(next);
        if (extra != null) {
            extra.accept(order);
        }
        baseMapper.updateById(order);
    }

    /** 按 ID 加载生产单，ID 为空或记录不存在则抛对应异常 */
    private ProductionOrder getOrderOrThrow(Long id) {
        if (id == null) {
            throw new BusinessException(400, "生产单ID不能为空");
        }
        ProductionOrder order = baseMapper.selectById(id);
        if (Objects.isNull(order)) {
            throw new BusinessException(404, "生产单不存在");
        }
        return order;
    }


}
