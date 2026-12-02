package org.smart.erp.master.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.smart.erp.master.entity.MaterialSupplier;

@Mapper
public interface MaterialSupplierMapper extends BaseMapper<MaterialSupplier> {

    /** Use the unique preferred supplier, or the only active option if none is preferred. */
    @Select("""
            SELECT CASE
                WHEN SUM(ms.preferred = 1) = 1 THEN MAX(CASE WHEN ms.preferred = 1 THEN ms.supplier_id END)
                WHEN COUNT(*) = 1 THEN MAX(ms.supplier_id)
                ELSE NULL
            END
            FROM md_material_supplier ms
            JOIN md_supplier s ON s.id = ms.supplier_id AND s.status = 1 AND s.deleted = 0
            WHERE ms.material_id = #{materialId} AND ms.status = 1 AND ms.deleted = 0
            """)
    Long selectDefaultSupplierId(@Param("materialId") Long materialId);
}
