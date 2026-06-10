package htmp.codien.quanlycodien.modules.newmodel.mp.dto.productMpCheckItemTemplate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MpCheckItemTemplateResponse {
    Long id;
    String type;
    String name;
    String requestContent;
    String standard;
    Long responsibility1Id;
    String responsibility1Name;
    Long responsibility2Id;
    String responsibility2Name;
    Boolean isActive;
}
