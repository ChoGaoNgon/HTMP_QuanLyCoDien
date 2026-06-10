package htmp.codien.quanlycodien.modules.newmodel.productModel.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ProductMarketType {
    DOMESTIC("Nội địa"),
    EXPORT("Xuất khẩu");

    private final String description;
}
