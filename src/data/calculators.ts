import { Calculator } from '../types/calculator';

export const calculators: Calculator[] = [
  {
    id: 'cha2ds2-vasc',
    name: 'Thang điểm CHA2DS2-VASc cho nguy cơ đột quỵ',
    shortName: 'CHA2DS2-VASc',
    category: 'Tim mạch',
    specialty: ['Tim mạch', 'Nội khoa'],
    description: 'Ước tính nguy cơ đột quỵ ở bệnh nhân rung nhĩ không do bệnh van tim.',
    whenToUse: 'Sử dụng cho bệnh nhân rung nhĩ để quyết định điều trị kháng đông.',
    pearls: [
      'Điểm 0 ở nam hoặc 1 ở nữ được coi là nguy cơ thấp.',
      'Kháng đông thường được khuyến nghị cho điểm ≥2 ở nam hoặc ≥3 ở nữ.'
    ],
    formula: 'C (1) + H (1) + A2 (2) + D (1) + S2 (2) + V (1) + A (1) + Sc (1)',
    references: ['Lip GY, et al. Chest. 2010.'],
    maxScore: 9,
    creator: 'Lip GY et al.',
    contributor: 'tritnq',
    inputs: [
      {
        id: 'age',
        label: 'Tuổi',
        type: 'radio',
        options: [
          { label: '< 65', value: 0 },
          { label: '65-74', value: 1 },
          { label: '≥ 75', value: 2 }
        ]
      },
      {
        id: 'sex',
        label: 'Giới tính',
        type: 'radio',
        options: [
          { label: 'Nam', value: 0 },
          { label: 'Nữ', value: 1 }
        ]
      },
      {
        id: 'chf',
        label: 'Suy tim sung huyết / Rối loạn chức năng thất trái',
        type: 'boolean',
        defaultValue: false
      },
      {
        id: 'htn',
        label: 'Tăng huyết áp',
        type: 'boolean',
        defaultValue: false
      },
      {
        id: 'stroke',
        label: 'Tiền sử Đột quỵ / TIA / Thuyên tắc mạch',
        type: 'boolean',
        defaultValue: false
      },
      {
        id: 'vascular',
        label: 'Bệnh mạch máu (Nhồi máu cơ tim, Bệnh mạch máu ngoại biên, Xơ vữa động mạch chủ)',
        type: 'boolean',
        defaultValue: false
      },
      {
        id: 'diabetes',
        label: 'Đái tháo đường',
        type: 'boolean',
        defaultValue: false
      }
    ],
    calculate: (values) => {
      let score = 0;
      score += values.age || 0;
      score += values.sex || 0;
      if (values.chf) score += 1;
      if (values.htn) score += 1;
      if (values.stroke) score += 2;
      if (values.vascular) score += 1;
      if (values.diabetes) score += 1;

      let interpretation = '';
      let recommendation = '';
      let colorClass = 'text-blue-600';
      let riskValue = 0;

      const riskMap: Record<number, number> = { 0: 0, 1: 1.3, 2: 2.2, 3: 3.2, 4: 4.0, 5: 6.7, 6: 9.8, 7: 9.6, 8: 6.7, 9: 15.2 };
      riskValue = riskMap[score] || 15.2;

      if (score === 0) {
        interpretation = 'Nguy cơ thấp';
        recommendation = 'Không cần điều trị kháng đông.';
        colorClass = 'text-green-600';
      } else if (score === 1) {
        interpretation = 'Nguy cơ trung bình';
        recommendation = 'Cân nhắc kháng đông tùy thuộc vào giới tính và các yếu tố khác.';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Nguy cơ cao';
        recommendation = 'Khuyến nghị điều trị kháng đông đường uống.';
        colorClass = 'text-red-600';
      }

      return { score, interpretation, recommendation, colorClass, riskValue };
    }
  },
  {
    id: 'bmi',
    name: 'Chỉ số khối cơ thể (BMI)',
    shortName: 'BMI',
    category: 'Tổng quát',
    specialty: ['Nội khoa', 'Dinh dưỡng'],
    description: 'Tính toán chỉ số khối cơ thể dựa trên chiều cao và cân nặng.',
    whenToUse: 'Đánh giá tình trạng dinh dưỡng và phân loại béo phì.',
    pearls: [
      'BMI không đo trực tiếp lượng mỡ cơ thể.',
      'Ở người châu Á, ngưỡng béo phì thường thấp hơn (≥ 25 kg/m²).'
    ],
    formula: 'Cân nặng (kg) / [Chiều cao (m)]²',
    references: ['WHO Technical Report Series, 2000.'],
    creator: 'WHO',
    contributor: 'tritnq',
    inputs: [
      { id: 'weight', label: 'Cân nặng', type: 'number', unit: 'kg', placeholder: 'ví dụ: 70' },
      { id: 'height', label: 'Chiều cao', type: 'number', unit: 'cm', placeholder: 'ví dụ: 170' }
    ],
    calculate: (values) => {
      const w = parseFloat(values.weight);
      const h = parseFloat(values.height) / 100;
      if (!w || !h) return { score: '?', interpretation: 'Vui lòng nhập đầy đủ thông tin' };
      
      const bmi = parseFloat((w / (h * h)).toFixed(1));
      let interpretation = '';
      let colorClass = '';

      if (bmi < 18.5) {
        interpretation = 'Gầy (Thiếu cân)';
        colorClass = 'text-blue-500';
      } else if (bmi < 23) {
        interpretation = 'Bình thường';
        colorClass = 'text-green-600';
      } else if (bmi < 25) {
        interpretation = 'Tiền béo phì';
        colorClass = 'text-yellow-500';
      } else if (bmi < 30) {
        interpretation = 'Béo phì độ I';
        colorClass = 'text-orange-500';
      } else {
        interpretation = 'Béo phì độ II trở lên';
        colorClass = 'text-red-600';
      }

      return { score: bmi, interpretation, colorClass };
    }
  },
  {
    id: 'gcs',
    name: 'Thang điểm hôn mê Glasgow (GCS)',
    shortName: 'GCS',
    category: 'Thần kinh',
    specialty: ['Cấp cứu', 'Hồi sức', 'Thần kinh'],
    description: 'Đánh giá mức độ ý thức của bệnh nhân sau chấn thương não.',
    whenToUse: 'Sử dụng trong cấp cứu và hồi sức để theo dõi tri giác.',
    pearls: [
      'Điểm thấp nhất là 3, cao nhất là 15.',
      'GCS ≤ 8 thường được coi là hôn mê và cần đặt nội khí quản.'
    ],
    formula: 'Mắt (4) + Lời nói (5) + Vận động (6)',
    references: ['Teasdale G, Jennett B. Lancet. 1974.'],
    maxScore: 15,
    creator: 'Teasdale & Jennett',
    contributor: 'tritnq',
    inputs: [
      {
        id: 'eye',
        label: 'Mở mắt (Eye Opening)',
        type: 'radio',
        helpText: 'Đánh giá khả năng mở mắt của bệnh nhân khi có kích thích.',
        options: [
          { label: 'Tự nhiên', value: 4 },
          { label: 'Khi gọi', value: 3 },
          { label: 'Khi gây đau', value: 2 },
          { label: 'Không mở mắt', value: 1 }
        ]
      },
      {
        id: 'verbal',
        label: 'Lời nói (Verbal Response)',
        type: 'radio',
        helpText: 'Đánh giá khả năng trả lời và định hướng của bệnh nhân.',
        options: [
          { label: 'Đúng hướng, rõ ràng', value: 5 },
          { label: 'Lẫn lộn', value: 4 },
          { label: 'Từ ngữ không phù hợp', value: 3 },
          { label: 'Âm thanh vô nghĩa', value: 2 },
          { label: 'Không đáp ứng', value: 1 }
        ]
      },
      {
        id: 'motor',
        label: 'Vận động (Motor Response)',
        type: 'radio',
        helpText: 'Đánh giá khả năng vận động theo lệnh hoặc đáp ứng với kích thích đau.',
        options: [
          { label: 'Làm theo lệnh', value: 6 },
          { label: 'Cấu gạt đúng', value: 5 },
          { label: 'Đáp ứng co lui (rút tay)', value: 4 },
          { label: 'Gồng cứng mất vỏ (co cứng)', value: 3 },
          { label: 'Duỗi cứng mất não', value: 2 },
          { label: 'Không đáp ứng', value: 1 }
        ]
      }
    ],
    calculate: (values) => {
      const e = values.eye || 0;
      const v = values.verbal || 0;
      const m = values.motor || 0;
      const score = e + v + m;
      let interpretation = '';
      let colorClass = '';
      let riskValue = 0;

      if (score >= 13) {
        interpretation = 'Chấn thương nhẹ';
        colorClass = 'text-green-600';
        riskValue = 10;
      } else if (score >= 9) {
        interpretation = 'Chấn thương trung bình';
        colorClass = 'text-yellow-600';
        riskValue = 40;
      } else {
        interpretation = 'Chấn thương nặng (Hôn mê)';
        colorClass = 'text-red-600';
        riskValue = 85;
      }

      return { score, interpretation, colorClass, riskValue };
    }
  },
  {
    id: 'curb-65',
    name: 'Thang điểm CURB-65 cho viêm phổi cộng đồng',
    shortName: 'CURB-65',
    category: 'Hô hấp',
    specialty: ['Hô hấp', 'Nội khoa', 'Cấp cứu'],
    description: 'Đánh giá mức độ nặng và nguy cơ tử vong ở bệnh nhân viêm phổi mắc phải tại cộng đồng.',
    whenToUse: 'Sử dụng để quyết định bệnh nhân viêm phổi cần điều trị ngoại trú, nội trú hay ICU.',
    pearls: [
      'C: Confusion (Lẫn lộn)',
      'U: Urea > 7 mmol/L',
      'R: Respiratory rate ≥ 30/min',
      'B: Blood pressure (SBP < 90 or DBP ≤ 60)',
      '65: Age ≥ 65'
    ],
    formula: 'Mỗi yếu tố tương ứng 1 điểm.',
    references: ['Lim WS, et al. Thorax. 2003.'],
    maxScore: 5,
    creator: 'Lim WS et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'confusion', label: 'Lẫn lộn mới xuất hiện', type: 'boolean' },
      { id: 'urea', label: 'Urea > 7 mmol/L (hoặc BUN > 19 mg/dL)', type: 'boolean' },
      { id: 'rr', label: 'Nhịp thở ≥ 30 lần/phút', type: 'boolean' },
      { id: 'bp', label: 'Huyết áp tâm thu < 90 hoặc tâm trương ≤ 60 mmHg', type: 'boolean' },
      { id: 'age', label: 'Tuổi ≥ 65', type: 'boolean' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.confusion) score += 1;
      if (values.urea) score += 1;
      if (values.rr) score += 1;
      if (values.bp) score += 1;
      if (values.age) score += 1;

      let interpretation = '';
      let recommendation = '';
      let colorClass = '';
      let riskValue = 0;

      const riskMap: Record<number, number> = { 0: 0.6, 1: 2.7, 2: 6.8, 3: 14.0, 4: 27.8, 5: 27.8 };
      riskValue = riskMap[score] || 27.8;

      if (score <= 1) {
        interpretation = 'Nguy cơ thấp (Tử vong < 3%)';
        recommendation = 'Có thể điều trị ngoại trú.';
        colorClass = 'text-green-600';
      } else if (score === 2) {
        interpretation = 'Nguy cơ trung bình (Tử vong 9%)';
        recommendation = 'Cân nhắc điều trị nội trú ngắn hạn hoặc theo dõi sát ngoại trú.';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Nguy cơ cao (Tử vong 15-40%)';
        recommendation = 'Cần nhập viện điều trị, cân nhắc ICU nếu điểm ≥ 4.';
        colorClass = 'text-red-600';
      }

      return { score, interpretation, recommendation, colorClass, riskValue };
    }
  },
  {
    id: 'apgar',
    name: 'Chỉ số APGAR cho trẻ sơ sinh',
    shortName: 'APGAR',
    category: 'Sản nhi',
    specialty: ['Nhi khoa', 'Sản khoa'],
    description: 'Đánh giá tình trạng sức khỏe của trẻ sơ sinh ngay sau khi chào đời.',
    whenToUse: 'Thực hiện ở phút thứ 1 và phút thứ 5 sau sinh.',
    pearls: [
      'A: Appearance (Màu sắc da)',
      'P: Pulse (Nhịp tim)',
      'G: Grimace (Phản xạ)',
      'A: Activity (Trương lực cơ)',
      'R: Respiration (Nhịp thở)'
    ],
    formula: 'Tổng điểm của 5 thành phần (mỗi thành phần 0-2 điểm).',
    references: ['Apgar V. Curr Res Anesth Analg. 1953.'],
    creator: 'Virginia Apgar',
    contributor: 'tritnq',
    inputs: [
      {
        id: 'heart',
        label: 'Nhịp tim (Pulse)',
        type: 'radio',
        options: [
          { label: 'Không có', value: 0 },
          { label: '< 100 lần/phút', value: 1 },
          { label: '≥ 100 lần/phút', value: 2 }
        ]
      },
      {
        id: 'respiration',
        label: 'Nhịp thở (Respiration)',
        type: 'radio',
        options: [
          { label: 'Không có', value: 0 },
          { label: 'Yếu, khóc rên', value: 1 },
          { label: 'Tốt, khóc to', value: 2 }
        ]
      },
      {
        id: 'muscle',
        label: 'Trương lực cơ (Activity)',
        type: 'radio',
        options: [
          { label: 'Nhão', value: 0 },
          { label: 'Co nhẹ các chi', value: 1 },
          { label: 'Cử động tích cực', value: 2 }
        ]
      },
      {
        id: 'reflex',
        label: 'Phản xạ khi kích thích (Grimace)',
        type: 'radio',
        options: [
          { label: 'Không đáp ứng', value: 0 },
          { label: 'Nhăn mặt', value: 1 },
          { label: 'Hắt hơi, ho, khóc', value: 2 }
        ]
      },
      {
        id: 'color',
        label: 'Màu sắc da (Appearance)',
        type: 'radio',
        options: [
          { label: 'Xanh tái hoặc trắng', value: 0 },
          { label: 'Thân hồng, chi xanh', value: 1 },
          { label: 'Hồng hào toàn thân', value: 2 }
        ]
      }
    ],
    calculate: (values) => {
      const score = (values.heart || 0) + (values.respiration || 0) + (values.muscle || 0) + (values.reflex || 0) + (values.color || 0);
      let interpretation = '';
      let colorClass = '';

      if (score >= 7) {
        interpretation = 'Bình thường';
        colorClass = 'text-green-600';
      } else if (score >= 4) {
        interpretation = 'Ngạt trung bình';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Ngạt nặng';
        colorClass = 'text-red-600';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'wells-dvt',
    name: 'Tiêu chuẩn Wells cho Thuyên tắc tĩnh mạch sâu (DVT)',
    shortName: 'Wells DVT',
    category: 'Mạch máu',
    specialty: ['Cấp cứu', 'Mạch máu', 'Nội khoa'],
    description: 'Đánh giá xác suất lâm sàng của thuyên tắc tĩnh mạch sâu.',
    whenToUse: 'Sử dụng cho bệnh nhân nghi ngờ DVT chi dưới.',
    pearls: [
      'Nếu xác suất thấp, D-dimer âm tính có thể loại trừ DVT.',
      'Nếu xác suất cao, cần làm siêu âm Doppler mạch máu.'
    ],
    formula: 'Tổng điểm các yếu tố nguy cơ.',
    references: ['Wells PS, et al. Lancet. 1997.'],
    creator: 'Wells PS et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'cancer', label: 'Ung thư đang tiến triển (điều trị trong 6 tháng qua)', type: 'boolean' },
      { id: 'paralysis', label: 'Liệt, yếu hoặc mới bất động chi dưới', type: 'boolean' },
      { id: 'bedridden', label: 'Mới nằm liệt giường > 3 ngày hoặc phẫu thuật lớn trong 12 tuần', type: 'boolean' },
      { id: 'tenderness', label: 'Đau khu trú dọc theo hệ tĩnh mạch sâu', type: 'boolean' },
      { id: 'swelling_entire', label: 'Sưng toàn bộ chân', type: 'boolean' },
      { id: 'swelling_calf', label: 'Sưng bắp chân > 3cm so với bên đối diện', type: 'boolean' },
      { id: 'pitting', label: 'Phù ấn lõm khu trú ở chân đau', type: 'boolean' },
      { id: 'collateral', label: 'Tuần hoàn bàng hệ tĩnh mạch nông (không phải giãn tĩnh mạch)', type: 'boolean' },
      { id: 'previous', label: 'Tiền sử DVT đã xác định', type: 'boolean' },
      { id: 'alternative', label: 'Chẩn đoán khác có khả năng hơn DVT', type: 'boolean', helpText: 'Trừ 2 điểm nếu có' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.cancer) score += 1;
      if (values.paralysis) score += 1;
      if (values.bedridden) score += 1;
      if (values.tenderness) score += 1;
      if (values.swelling_entire) score += 1;
      if (values.swelling_calf) score += 1;
      if (values.pitting) score += 1;
      if (values.collateral) score += 1;
      if (values.previous) score += 1;
      if (values.alternative) score -= 2;

      let interpretation = '';
      let colorClass = '';

      if (score >= 3) {
        interpretation = 'Xác suất cao (75%)';
        colorClass = 'text-red-600';
      } else if (score >= 1) {
        interpretation = 'Xác suất trung bình (17%)';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Xác suất thấp (3%)';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'heart-score',
    name: 'Thang điểm HEART cho đau ngực tại cấp cứu',
    shortName: 'HEART Score',
    category: 'Tim mạch',
    specialty: ['Cấp cứu', 'Tim mạch'],
    description: 'Dự đoán nguy cơ biến cố tim mạch chính (MACE) trong 6 tuần.',
    whenToUse: 'Sử dụng cho bệnh nhân ≥ 21 tuổi nhập viện vì đau ngực nghi ngờ do tim.',
    pearls: [
      'H: History (Tiền sử)',
      'E: ECG (Điện tâm đồ)',
      'A: Age (Tuổi)',
      'R: Risk factors (Yếu tố nguy cơ)',
      'T: Troponin'
    ],
    formula: 'Tổng điểm 5 thành phần (mỗi thành phần 0-2 điểm).',
    references: ['Six AJ, et al. Neth Heart J. 2008.'],
    creator: 'Six AJ et al.',
    contributor: 'tritnq',
    maxScore: 10,
    inputs: [
      {
        id: 'history',
        label: 'Tiền sử (History)',
        type: 'radio',
        helpText: 'Đánh giá mức độ nghi ngờ của triệu chứng đau ngực.',
        options: [
          { label: 'Nghi ngờ cao', value: 2 },
          { label: 'Nghi ngờ vừa', value: 1 },
          { label: 'Nghi ngờ ít', value: 0 }
        ]
      },
      {
        id: 'ecg',
        label: 'Điện tâm đồ (ECG)',
        type: 'radio',
        helpText: 'Đánh giá các thay đổi trên ECG lúc nhập viện.',
        options: [
          { label: 'ST chênh xuống đáng kể', value: 2 },
          { label: 'Rối loạn tái cực không đặc hiệu', value: 1 },
          { label: 'Bình thường', value: 0 }
        ]
      },
      {
        id: 'age',
        label: 'Tuổi',
        type: 'radio',
        options: [
          { label: '≥ 65', value: 2 },
          { label: '45 - 64', value: 1 },
          { label: '< 45', value: 0 }
        ]
      },
      {
        id: 'risk',
        label: 'Yếu tố nguy cơ (Đái tháo đường, HTN, Hút thuốc, Rối loạn lipid, Béo phì, Tiền sử gia đình)',
        type: 'radio',
        helpText: 'Các yếu tố nguy cơ tim mạch truyền thống.',
        options: [
          { label: '≥ 3 yếu tố nguy cơ hoặc tiền sử bệnh mạch vành', value: 2 },
          { label: '1 hoặc 2 yếu tố nguy cơ', value: 1 },
          { label: 'Không có yếu tố nguy cơ', value: 0 }
        ]
      },
      {
        id: 'troponin',
        label: 'Troponin (lần đầu)',
        type: 'radio',
        helpText: 'Nồng độ Troponin tim lúc nhập viện.',
        options: [
          { label: '≥ 3 lần giới hạn trên', value: 2 },
          { label: '1 - 3 lần giới hạn trên', value: 1 },
          { label: '≤ giới hạn trên', value: 0 }
        ]
      }
    ],
    calculate: (values) => {
      const score = (values.history || 0) + (values.ecg || 0) + (values.age || 0) + (values.risk || 0) + (values.troponin || 0);
      let interpretation = '';
      let recommendation = '';
      let colorClass = '';
      let riskValue = 0;

      if (score <= 3) {
        interpretation = 'Nguy cơ thấp (0.9 - 1.7% MACE)';
        recommendation = 'Có thể cân nhắc cho ra viện sớm.';
        colorClass = 'text-green-600';
        riskValue = 1.7;
      } else if (score <= 6) {
        interpretation = 'Nguy cơ trung bình (12 - 16.6% MACE)';
        recommendation = 'Cần nhập viện theo dõi và làm thêm xét nghiệm.';
        colorClass = 'text-yellow-600';
        riskValue = 16.6;
      } else {
        interpretation = 'Nguy cơ cao (50 - 65% MACE)';
        recommendation = 'Cần can thiệp xâm lấn sớm.';
        colorClass = 'text-red-600';
        riskValue = 65;
      }

      return { score, interpretation, recommendation, colorClass, riskValue };
    }
  },
  {
    id: 'hear-score',
    name: 'Thang điểm HEAR cho đau ngực (không Troponin)',
    shortName: 'HEAR Score',
    category: 'Tim mạch',
    specialty: ['Cấp cứu', 'Tim mạch'],
    description: 'Đánh giá nguy cơ biến cố tim mạch chính (MACE) mà không cần xét nghiệm Troponin.',
    whenToUse: 'Sử dụng để xác định bệnh nhân đau ngực có nguy cơ cực thấp, có thể không cần làm xét nghiệm Troponin.',
    pearls: [
      'H: History (Tiền sử)',
      'E: ECG (Điện tâm đồ)',
      'A: Age (Tuổi)',
      'R: Risk factors (Yếu tố nguy cơ)',
      'Nếu HEAR ≤ 1: Nguy cơ MACE cực thấp (< 1%).'
    ],
    formula: 'Tổng điểm 4 thành phần (mỗi thành phần 0-2 điểm).',
    references: ['Smith SW, et al. HEAR score for low-risk chest pain. 2017.'],
    maxScore: 8,
    inputs: [
      {
        id: 'history',
        label: 'Tiền sử (History)',
        type: 'radio',
        helpText: 'Đánh giá mức độ nghi ngờ của triệu chứng đau ngực.',
        options: [
          { label: 'Nghi ngờ cao', value: 2 },
          { label: 'Nghi ngờ vừa', value: 1 },
          { label: 'Nghi ngờ ít', value: 0 }
        ]
      },
      {
        id: 'ecg',
        label: 'Điện tâm đồ (ECG)',
        type: 'radio',
        helpText: 'Đánh giá các thay đổi trên ECG lúc nhập viện.',
        options: [
          { label: 'ST chênh xuống đáng kể', value: 2 },
          { label: 'Rối loạn tái cực không đặc hiệu', value: 1 },
          { label: 'Bình thường', value: 0 }
        ]
      },
      {
        id: 'age',
        label: 'Tuổi',
        type: 'radio',
        options: [
          { label: '≥ 65', value: 2 },
          { label: '45 - 64', value: 1 },
          { label: '< 45', value: 0 }
        ]
      },
      {
        id: 'risk',
        label: 'Yếu tố nguy cơ (Đái tháo đường, HTN, Hút thuốc, Rối loạn lipid, Béo phì, Tiền sử gia đình)',
        type: 'radio',
        helpText: 'Các yếu tố nguy cơ tim mạch truyền thống.',
        options: [
          { label: '≥ 3 yếu tố nguy cơ hoặc tiền sử bệnh mạch vành', value: 2 },
          { label: '1 hoặc 2 yếu tố nguy cơ', value: 1 },
          { label: 'Không có yếu tố nguy cơ', value: 0 }
        ]
      }
    ],
    calculate: (values) => {
      const score = (values.history || 0) + (values.ecg || 0) + (values.age || 0) + (values.risk || 0);
      let interpretation = '';
      let recommendation = '';
      let colorClass = '';
      let riskValue = 0;

      if (score <= 1) {
        interpretation = 'Nguy cơ cực thấp (~0.9% MACE)';
        recommendation = 'Có thể cân nhắc không cần làm xét nghiệm Troponin và cho ra viện sớm.';
        colorClass = 'text-green-600';
        riskValue = 0.9;
      } else {
        interpretation = 'Cần làm xét nghiệm Troponin';
        recommendation = 'Điểm HEAR ≥ 2 yêu cầu xét nghiệm Troponin để hoàn thành thang điểm HEART và đánh giá nguy cơ.';
        colorClass = 'text-yellow-600';
        riskValue = 12; // Placeholder for non-low risk
      }

      return { score, interpretation, recommendation, colorClass, riskValue };
    }
  },
  {
    id: 'sofa',
    name: 'Thang điểm SOFA (Đánh giá suy chức năng cơ quan liên quan đến nhiễm khuẩn)',
    shortName: 'SOFA',
    category: 'Hồi sức',
    specialty: ['Hồi sức', 'Cấp cứu', 'Truyền nhiễm'],
    description: 'Đánh giá mức độ suy chức năng các cơ quan trong nhiễm khuẩn huyết.',
    whenToUse: 'Sử dụng trong ICU để theo dõi diễn tiến của bệnh nhân nhiễm khuẩn.',
    pearls: [
      'Đánh giá 6 hệ cơ quan: Hô hấp, Đông máu, Gan, Tim mạch, Thần kinh, Thận.',
      'Sự thay đổi điểm SOFA ≥ 2 điểm so với ban đầu gợi ý nhiễm khuẩn huyết.'
    ],
    formula: 'Tổng điểm từ 6 hệ cơ quan (mỗi hệ 0-4 điểm).',
    references: ['Vincent JL, et al. Intensive Care Med. 1996.'],
    creator: 'Vincent JL et al.',
    contributor: 'tritnq',
    maxScore: 24,
    inputs: [
      {
        id: 'resp',
        label: 'Hô hấp (PaO2/FiO2 mmHg)',
        type: 'radio',
        options: [
          { label: '< 100 với hỗ trợ hô hấp', value: 4 },
          { label: '< 200 với hỗ trợ hô hấp', value: 3 },
          { label: '< 300', value: 2 },
          { label: '< 400', value: 1 },
          { label: '≥ 400', value: 0 }
        ]
      },
      {
        id: 'coag',
        label: 'Đông máu (Tiểu cầu x10³/µL)',
        type: 'radio',
        options: [
          { label: '< 20', value: 4 },
          { label: '< 50', value: 3 },
          { label: '< 100', value: 2 },
          { label: '< 150', value: 1 },
          { label: '≥ 150', value: 0 }
        ]
      },
      {
        id: 'liver',
        label: 'Gan (Bilirubin mg/dL)',
        type: 'radio',
        options: [
          { label: '> 12.0', value: 4 },
          { label: '6.0 - 11.9', value: 3 },
          { label: '2.0 - 5.9', value: 2 },
          { label: '1.2 - 1.9', value: 1 },
          { label: '< 1.2', value: 0 }
        ]
      },
      {
        id: 'cv',
        label: 'Tim mạch (Huyết áp / Vận mạch)',
        type: 'radio',
        options: [
          { label: 'Dopamine > 15 hoặc Epi/Norepi > 0.1', value: 4 },
          { label: 'Dopamine > 5 hoặc Epi/Norepi ≤ 0.1', value: 3 },
          { label: 'Dopamine ≤ 5 hoặc Dobutamine (bất kỳ liều nào)', value: 2 },
          { label: 'MAP < 70 mmHg', value: 1 },
          { label: 'MAP ≥ 70 mmHg', value: 0 }
        ]
      },
      {
        id: 'gcs',
        label: 'Thần kinh (Thang điểm GCS)',
        type: 'radio',
        options: [
          { label: '< 6', value: 4 },
          { label: '6 - 9', value: 3 },
          { label: '10 - 12', value: 2 },
          { label: '13 - 14', value: 1 },
          { label: '15', value: 0 }
        ]
      },
      {
        id: 'renal',
        label: 'Thận (Creatinine mg/dL hoặc Nước tiểu)',
        type: 'radio',
        options: [
          { label: '> 5.0 hoặc < 200 ml/ngày', value: 4 },
          { label: '3.5 - 4.9', value: 3 },
          { label: '2.0 - 3.4', value: 2 },
          { label: '1.2 - 1.9', value: 1 },
          { label: '< 1.2', value: 0 }
        ]
      }
    ],
    calculate: (values) => {
      const score = (values.resp || 0) + (values.coag || 0) + (values.liver || 0) + (values.cv || 0) + (values.gcs || 0) + (values.renal || 0);
      let interpretation = `Điểm SOFA: ${score}`;
      let colorClass = '';
      let riskValue = 0;

      if (score >= 15) {
        colorClass = 'text-red-700';
        riskValue = 85;
      } else if (score >= 10) {
        colorClass = 'text-red-500';
        riskValue = 45;
      } else if (score >= 5) {
        colorClass = 'text-yellow-600';
        riskValue = 20;
      } else {
        colorClass = 'text-green-600';
        riskValue = 5;
      }

      return { score, interpretation, colorClass, riskValue };
    }
  },
  {
    id: 'child-pugh',
    name: 'Thang điểm Child-Pugh cho tiên lượng xơ gan',
    shortName: 'Child-Pugh',
    category: 'Tiêu hóa',
    specialty: ['Tiêu hóa', 'Nội khoa'],
    description: 'Đánh giá mức độ nghiêm trọng và tiên lượng của bệnh gan mạn tính.',
    whenToUse: 'Sử dụng cho bệnh nhân xơ gan để phân loại mức độ suy gan.',
    pearls: [
      'Phân loại A, B, C dựa trên tổng điểm.',
      'Cần lưu ý các yếu tố chủ quan như mức độ cổ trướng và bệnh não gan.'
    ],
    formula: 'Tổng điểm của 5 chỉ số (mỗi chỉ số 1-3 điểm).',
    references: ['Pugh RN, et al. Br J Surg. 1973.'],
    creator: 'Pugh RN et al.',
    contributor: 'tritnq',
    inputs: [
      {
        id: 'bilirubin',
        label: 'Bilirubin toàn phần (mg/dL)',
        type: 'radio',
        options: [
          { label: '< 2', value: 1 },
          { label: '2 - 3', value: 2 },
          { label: '> 3', value: 3 }
        ]
      },
      {
        id: 'albumin',
        label: 'Albumin huyết thanh (g/dL)',
        type: 'radio',
        options: [
          { label: '> 3.5', value: 1 },
          { label: '2.8 - 3.5', value: 2 },
          { label: '< 2.8', value: 3 }
        ]
      },
      {
        id: 'inr',
        label: 'INR',
        type: 'radio',
        options: [
          { label: '< 1.7', value: 1 },
          { label: '1.7 - 2.3', value: 2 },
          { label: '> 2.3', value: 3 }
        ]
      },
      {
        id: 'ascites',
        label: 'Cổ trướng (Ascites)',
        type: 'radio',
        options: [
          { label: 'Không có', value: 1 },
          { label: 'Ít (đáp ứng với lợi tiểu)', value: 2 },
          { label: 'Nhiều (kháng lợi tiểu)', value: 3 }
        ]
      },
      {
        id: 'encephalopathy',
        label: 'Bệnh não gan (Encephalopathy)',
        type: 'radio',
        options: [
          { label: 'Không có', value: 1 },
          { label: 'Độ 1-2', value: 2 },
          { label: 'Độ 3-4', value: 3 }
        ]
      }
    ],
    calculate: (values) => {
      const score = (values.bilirubin || 0) + (values.albumin || 0) + (values.inr || 0) + (values.ascites || 0) + (values.encephalopathy || 0);
      let interpretation = '';
      let recommendation = '';
      let colorClass = '';

      if (score >= 5 && score <= 6) {
        interpretation = 'Child-Pugh A (Sống sót 1 năm: 100%)';
        recommendation = 'Bệnh gan còn bù.';
        colorClass = 'text-green-600';
      } else if (score <= 9) {
        interpretation = 'Child-Pugh B (Sống sót 1 năm: 80%)';
        recommendation = 'Bệnh gan mất bù đáng kể.';
        colorClass = 'text-yellow-600';
      } else if (score >= 10) {
        interpretation = 'Child-Pugh C (Sống sót 1 năm: 45%)';
        recommendation = 'Bệnh gan giai đoạn cuối.';
        colorClass = 'text-red-600';
      }

      return { score, interpretation, recommendation, colorClass };
    }
  },
  {
    id: 'gfr-ckd-epi',
    name: 'Độ lọc cầu thận (eGFR) theo CKD-EPI (2021)',
    shortName: 'eGFR CKD-EPI',
    category: 'Thận học',
    specialty: ['Thận học', 'Nội khoa'],
    description: 'Ước tính độ lọc cầu thận dựa trên Creatinine huyết thanh, tuổi và giới tính.',
    whenToUse: 'Đánh giá chức năng thận và phân giai đoạn bệnh thận mạn.',
    pearls: [
      'Công thức CKD-EPI 2021 không còn sử dụng yếu tố chủng tộc.',
      'Chính xác hơn công thức MDRD, đặc biệt ở mức GFR cao.'
    ],
    formula: 'Phức tạp, dựa trên Creatinine, Tuổi và Giới tính.',
    references: ['Inker LA, et al. N Engl J Med. 2021.'],
    creator: 'Inker LA et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'creatinine', label: 'Creatinine huyết thanh', type: 'number', unit: 'mg/dL', placeholder: 'ví dụ: 1.0' },
      { id: 'age', label: 'Tuổi', type: 'number', placeholder: 'ví dụ: 50' },
      {
        id: 'sex',
        label: 'Giới tính',
        type: 'radio',
        options: [
          { label: 'Nam', value: 'male' },
          { label: 'Nữ', value: 'female' }
        ]
      }
    ],
    calculate: (values) => {
      const scr = parseFloat(values.creatinine);
      const age = parseFloat(values.age);
      const sex = values.sex;

      if (!scr || !age || !sex) return { score: '?', interpretation: 'Vui lòng nhập đầy đủ thông tin' };

      const kappa = sex === 'female' ? 0.7 : 0.9;
      const alpha = sex === 'female' ? -0.241 : -0.302;
      const genderConstant = sex === 'female' ? 1.012 : 1;

      const gfr = 142 * Math.pow(Math.min(scr / kappa, 1), alpha) * 
                  Math.pow(Math.max(scr / kappa, 1), -1.2) * 
                  Math.pow(0.9938, age) * genderConstant;

      const score = Math.round(gfr);
      let interpretation = '';
      let colorClass = '';

      if (score >= 90) {
        interpretation = 'Giai đoạn 1: Bình thường hoặc cao';
        colorClass = 'text-green-600';
      } else if (score >= 60) {
        interpretation = 'Giai đoạn 2: Giảm nhẹ';
        colorClass = 'text-green-500';
      } else if (score >= 45) {
        interpretation = 'Giai đoạn 3a: Giảm nhẹ đến trung bình';
        colorClass = 'text-yellow-500';
      } else if (score >= 30) {
        interpretation = 'Giai đoạn 3b: Giảm trung bình đến nặng';
        colorClass = 'text-orange-500';
      } else if (score >= 15) {
        interpretation = 'Giai đoạn 4: Giảm nặng';
        colorClass = 'text-red-500';
      } else {
        interpretation = 'Giai đoạn 5: Suy thận (Cần lọc máu)';
        colorClass = 'text-red-700';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'gfr-mdrd',
    name: 'Độ lọc cầu thận (eGFR) theo MDRD (4 biến)',
    shortName: 'eGFR MDRD',
    category: 'Thận học',
    specialty: ['Thận học', 'Nội khoa'],
    description: 'Ước tính độ lọc cầu thận dựa trên Creatinine, tuổi, giới tính và chủng tộc.',
    whenToUse: 'Đánh giá chức năng thận khi không có công thức CKD-EPI hoặc để so sánh.',
    pearls: [
      'Công thức MDRD 4 biến sử dụng Creatinine huyết thanh, tuổi, giới tính và chủng tộc.',
      'Được thiết kế cho bệnh nhân có bệnh thận mạn tính.',
      'Có thể kém chính xác hơn CKD-EPI ở mức GFR cao (> 60).'
    ],
    formula: 'eGFR = 175 × (Scr)^-1.154 × (Age)^-0.203 × (0.742 if female) × (1.212 if Black)',
    references: ['Levey AS, et al. Ann Intern Med. 2006.'],
    creator: 'Levey AS et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'creatinine', label: 'Creatinine huyết thanh', type: 'number', unit: 'mg/dL', placeholder: 'ví dụ: 1.0' },
      { id: 'age', label: 'Tuổi', type: 'number', placeholder: 'ví dụ: 50' },
      {
        id: 'sex',
        label: 'Giới tính',
        type: 'radio',
        options: [
          { label: 'Nam', value: 'male' },
          { label: 'Nữ', value: 'female' }
        ]
      },
      {
        id: 'race',
        label: 'Chủng tộc',
        type: 'radio',
        options: [
          { label: 'Da đen', value: 'black' },
          { label: 'Khác', value: 'other' }
        ]
      }
    ],
    calculate: (values) => {
      const scr = parseFloat(values.creatinine);
      const age = parseFloat(values.age);
      const sex = values.sex;
      const race = values.race;

      if (!scr || !age || !sex || !race) return { score: '?', interpretation: 'Vui lòng nhập đầy đủ thông tin' };

      let gfr = 175 * Math.pow(scr, -1.154) * Math.pow(age, -0.203);
      if (sex === 'female') gfr *= 0.742;
      if (race === 'black') gfr *= 1.212;

      const score = Math.round(gfr);
      let interpretation = '';
      let colorClass = '';

      if (score >= 90) {
        interpretation = 'Giai đoạn 1: Bình thường hoặc cao';
        colorClass = 'text-green-600';
      } else if (score >= 60) {
        interpretation = 'Giai đoạn 2: Giảm nhẹ';
        colorClass = 'text-green-500';
      } else if (score >= 45) {
        interpretation = 'Giai đoạn 3a: Giảm nhẹ đến trung bình';
        colorClass = 'text-yellow-500';
      } else if (score >= 30) {
        interpretation = 'Giai đoạn 3b: Giảm trung bình đến nặng';
        colorClass = 'text-orange-500';
      } else if (score >= 15) {
        interpretation = 'Giai đoạn 4: Giảm nặng';
        colorClass = 'text-red-500';
      } else {
        interpretation = 'Giai đoạn 5: Suy thận (Cần lọc máu)';
        colorClass = 'text-red-700';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'wells-pe',
    name: 'Tiêu chuẩn Wells cho Thuyên tắc phổi (PE)',
    shortName: 'Wells PE',
    category: 'Hô hấp',
    specialty: ['Cấp cứu', 'Hô hấp', 'Nội khoa'],
    description: 'Đánh giá xác suất lâm sàng của thuyên tắc phổi.',
    whenToUse: 'Sử dụng cho bệnh nhân nghi ngờ thuyên tắc phổi.',
    pearls: [
      'Xác suất thấp kết hợp D-dimer âm tính có thể loại trừ PE.',
      'Xác suất cao cần chụp CT mạch máu phổi (CTPA).'
    ],
    formula: 'Tổng điểm các yếu tố nguy cơ.',
    references: ['Wells PS, et al. Ann Intern Med. 2001.'],
    creator: 'Wells PS et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'signs', label: 'Triệu chứng lâm sàng của DVT (sưng chân, đau khi sờ nắn)', type: 'boolean' },
      { id: 'alternative', label: 'Chẩn đoán khác ít khả năng hơn PE', type: 'boolean' },
      { id: 'heart_rate', label: 'Nhịp tim > 100 lần/phút', type: 'boolean' },
      { id: 'immobilization', label: 'Bất động hoặc phẫu thuật trong 4 tuần qua', type: 'boolean' },
      { id: 'previous', label: 'Tiền sử DVT hoặc PE', type: 'boolean' },
      { id: 'hemoptysis', label: 'Ho ra máu', type: 'boolean' },
      { id: 'malignancy', label: 'Ung thư (đang điều trị, trong 6 tháng qua hoặc đang chăm sóc giảm nhẹ)', type: 'boolean' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.signs) score += 3;
      if (values.alternative) score += 3;
      if (values.heart_rate) score += 1.5;
      if (values.immobilization) score += 1.5;
      if (values.previous) score += 1.5;
      if (values.hemoptysis) score += 1;
      if (values.malignancy) score += 1;

      let interpretation = '';
      let colorClass = '';

      if (score > 6) {
        interpretation = 'Xác suất cao (59%)';
        colorClass = 'text-red-600';
      } else if (score >= 2) {
        interpretation = 'Xác suất trung bình (16%)';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Xác suất thấp (3%)';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'meld',
    name: 'Thang điểm MELD (Model for End-Stage Liver Disease)',
    shortName: 'MELD',
    category: 'Tiêu hóa',
    specialty: ['Tiêu hóa', 'Nội khoa', 'Ngoại khoa'],
    description: 'Dự đoán tỷ lệ tử vong trong 3 tháng ở bệnh nhân bệnh gan giai đoạn cuối.',
    whenToUse: 'Sử dụng để ưu tiên ghép gan và đánh giá tiên lượng xơ gan.',
    pearls: [
      'Sử dụng các chỉ số: Bilirubin, INR, Creatinine.',
      'Nếu bệnh nhân đã lọc máu ≥ 2 lần trong tuần qua, Creatinine được tính là 4.0 mg/dL.'
    ],
    formula: '3.78×ln[bilirubin (mg/dL)] + 11.2×ln[INR] + 9.57×ln[creatinine (mg/dL)] + 6.43',
    references: ['Kamath PS, et al. Hepatology. 2001.'],
    creator: 'Kamath PS et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'bilirubin', label: 'Bilirubin toàn phần', type: 'number', unit: 'mg/dL' },
      { id: 'inr', label: 'INR', type: 'number' },
      { id: 'creatinine', label: 'Creatinine huyết thanh', type: 'number', unit: 'mg/dL' },
      { id: 'dialysis', label: 'Bệnh nhân có lọc máu ≥ 2 lần trong tuần qua?', type: 'boolean' }
    ],
    calculate: (values) => {
      let bili = parseFloat(values.bilirubin);
      let inr = parseFloat(values.inr);
      let creat = values.dialysis ? 4.0 : parseFloat(values.creatinine);

      if (!bili || !inr || !creat) return { score: '?', interpretation: 'Vui lòng nhập đầy đủ thông tin' };

      // Clamp values to minimum of 1.0 per MELD rules
      bili = Math.max(bili, 1.0);
      inr = Math.max(inr, 1.0);
      creat = Math.max(creat, 1.0);

      const meld = 3.78 * Math.log(bili) + 11.2 * Math.log(inr) + 9.57 * Math.log(creat) + 6.43;
      const score = Math.round(meld);

      let interpretation = '';
      let colorClass = '';

      if (score >= 40) {
        interpretation = 'Tử vong 3 tháng: 71.3%';
        colorClass = 'text-red-700';
      } else if (score >= 30) {
        interpretation = 'Tử vong 3 tháng: 52.6%';
        colorClass = 'text-red-600';
      } else if (score >= 20) {
        interpretation = 'Tử vong 3 tháng: 19.6%';
        colorClass = 'text-orange-500';
      } else if (score >= 10) {
        interpretation = 'Tử vong 3 tháng: 6.0%';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Tử vong 3 tháng: 1.9%';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'qsofa',
    name: 'Thang điểm qSOFA (Quick SOFA)',
    shortName: 'qSOFA',
    category: 'Hồi sức',
    specialty: ['Cấp cứu', 'Hồi sức', 'Nội khoa'],
    description: 'Nhận diện nhanh bệnh nhân nghi ngờ nhiễm khuẩn có nguy cơ tử vong cao ngoài ICU.',
    whenToUse: 'Sử dụng tại giường bệnh cho bệnh nhân nghi ngờ nhiễm khuẩn.',
    pearls: [
      'qSOFA ≥ 2 điểm gợi ý kết cục xấu (tử vong hoặc nằm ICU kéo dài).',
      'Không dùng để chẩn đoán nhiễm khuẩn huyết mà để đánh giá nguy cơ.'
    ],
    formula: 'Nhịp thở ≥ 22 (1) + Ý thức thay đổi (1) + Huyết áp tâm thu ≤ 100 (1)',
    references: ['Singer M, et al. JAMA. 2016.'],
    creator: 'Singer M et al.',
    contributor: 'tritnq',
    maxScore: 3,
    inputs: [
      { id: 'rr', label: 'Nhịp thở ≥ 22 lần/phút', type: 'boolean' },
      { id: 'mental', label: 'Thay đổi ý thức (GCS < 15)', type: 'boolean' },
      { id: 'sbp', label: 'Huyết áp tâm thu ≤ 100 mmHg', type: 'boolean' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.rr) score += 1;
      if (values.mental) score += 1;
      if (values.sbp) score += 1;

      let interpretation = '';
      let recommendation = '';
      let colorClass = '';
      let riskValue = 0;

      if (score >= 2) {
        interpretation = 'Nguy cơ cao (Tử vong nội viện tăng gấp 3-14 lần)';
        recommendation = 'Cần đánh giá kỹ tình trạng suy tạng và cân nhắc chuyển ICU.';
        colorClass = 'text-red-600';
        riskValue = 25;
      } else {
        interpretation = 'Nguy cơ thấp';
        recommendation = 'Tiếp tục theo dõi lâm sàng.';
        colorClass = 'text-green-600';
        riskValue = 3;
      }

      return { score, interpretation, recommendation, colorClass, riskValue };
    }
  },
  {
    id: 'sirs',
    name: 'Tiêu chuẩn SIRS (Hội chứng đáp ứng viêm hệ thống)',
    shortName: 'SIRS',
    category: 'Hồi sức',
    specialty: ['Hồi sức', 'Cấp cứu', 'Truyền nhiễm'],
    description: 'Xác định sự hiện diện của hội chứng đáp ứng viêm hệ thống.',
    whenToUse: 'Đánh giá bệnh nhân nghi ngờ nhiễm trùng hoặc viêm hệ thống.',
    pearls: [
      'SIRS ≥ 2 điểm định nghĩa có hội chứng đáp ứng viêm hệ thống.',
      'SIRS không còn là tiêu chuẩn bắt buộc để chẩn đoán Sepsis (Sepsis-3), nhưng vẫn hữu ích để sàng lọc.'
    ],
    formula: 'Tổng điểm 4 thành phần (mỗi thành phần 1 điểm).',
    references: ['Bone RC, et al. Chest. 1992.'],
    creator: 'Bone RC et al.',
    contributor: 'tritnq',
    maxScore: 4,
    inputs: [
      { id: 'temp', label: 'Nhiệt độ > 38°C hoặc < 36°C', type: 'boolean' },
      { id: 'hr', label: 'Nhịp tim > 90 lần/phút', type: 'boolean' },
      { id: 'rr', label: 'Nhịp thở > 20 lần/phút hoặc PaCO2 < 32 mmHg', type: 'boolean' },
      { id: 'wbc', label: 'Bạch cầu > 12,000 hoặc < 4,000 hoặc > 10% bạch cầu non (bands)', type: 'boolean' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.temp) score += 1;
      if (values.hr) score += 1;
      if (values.rr) score += 1;
      if (values.wbc) score += 1;

      let interpretation = '';
      let colorClass = '';
      let riskValue = 0;

      if (score >= 2) {
        interpretation = 'Dương tính với SIRS';
        colorClass = 'text-red-600';
        riskValue = 40;
      } else {
        interpretation = 'Âm tính với SIRS';
        colorClass = 'text-green-600';
        riskValue = 5;
      }

      return { score, interpretation, colorClass, riskValue };
    }
  },
  {
    id: 'abcd2',
    name: 'Thang điểm ABCD2 cho nguy cơ đột quỵ sau TIA',
    shortName: 'ABCD2',
    category: 'Thần kinh',
    specialty: ['Thần kinh', 'Cấp cứu'],
    description: 'Dự đoán nguy cơ đột quỵ trong 2-90 ngày sau cơn thiếu máu não cục bộ thoáng qua (TIA).',
    whenToUse: 'Sử dụng cho bệnh nhân vừa có cơn TIA.',
    pearls: [
      'A: Age (Tuổi)',
      'B: Blood Pressure (Huyết áp)',
      'C: Clinical Features (Triệu chứng lâm sàng)',
      'D: Duration (Thời gian triệu chứng)',
      'D: Diabetes (Đái tháo đường)'
    ],
    formula: 'Tổng điểm các thành phần.',
    references: ['Johnston SC, et al. Lancet. 2007.'],
    creator: 'Johnston SC et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'age', label: 'Tuổi ≥ 60', type: 'boolean' },
      { id: 'bp', label: 'Huyết áp tâm thu ≥ 140 hoặc tâm trương ≥ 90 mmHg', type: 'boolean' },
      {
        id: 'clinical',
        label: 'Triệu chứng lâm sàng',
        type: 'radio',
        options: [
          { label: 'Yếu nửa người (có hoặc không kèm rối loạn ngôn ngữ)', value: 2 },
          { label: 'Rối loạn ngôn ngữ đơn thuần (không yếu liệt)', value: 1 },
          { label: 'Triệu chứng khác', value: 0 }
        ]
      },
      {
        id: 'duration',
        label: 'Thời gian kéo dài triệu chứng',
        type: 'radio',
        options: [
          { label: '≥ 60 phút', value: 2 },
          { label: '10 - 59 phút', value: 1 },
          { label: '< 100 phút', value: 0 }
        ]
      },
      { id: 'diabetes', label: 'Tiền sử Đái tháo đường', type: 'boolean' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.age) score += 1;
      if (values.bp) score += 1;
      score += (values.clinical || 0);
      score += (values.duration || 0);
      if (values.diabetes) score += 1;

      let interpretation = '';
      let recommendation = '';
      let colorClass = '';

      if (score >= 6) {
        interpretation = 'Nguy cơ cao (8.1% đột quỵ trong 2 ngày)';
        recommendation = 'Cần nhập viện theo dõi sát.';
        colorClass = 'text-red-600';
      } else if (score >= 4) {
        interpretation = 'Nguy cơ trung bình (4.1% đột quỵ trong 2 ngày)';
        recommendation = 'Cân nhắc nhập viện hoặc khảo sát mạch máu nhanh chóng.';
        colorClass = 'text-yellow-600';
      } else {
        interpretation = 'Nguy cơ thấp (1.0% đột quỵ trong 2 ngày)';
        recommendation = 'Có thể khảo sát ngoại trú nhanh.';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, recommendation, colorClass };
    }
  },
  {
    id: 'has-bled',
    name: 'Thang điểm HAS-BLED cho nguy cơ xuất huyết',
    shortName: 'HAS-BLED',
    category: 'Tim mạch',
    specialty: ['Tim mạch', 'Nội khoa'],
    description: 'Ước tính nguy cơ xuất huyết lớn ở bệnh nhân rung nhĩ đang dùng kháng đông.',
    whenToUse: 'Sử dụng để đánh giá nguy cơ chảy máu trước khi bắt đầu kháng đông.',
    pearls: [
      'Điểm ≥ 3 gợi ý nguy cơ xuất huyết cao.',
      'Không dùng để chống chỉ định kháng đông mà để điều chỉnh các yếu tố nguy cơ có thể thay đổi được.'
    ],
    formula: 'Mỗi yếu tố tương ứng 1 điểm.',
    references: ['Pisters R, et al. Chest. 2010.'],
    creator: 'Pisters R et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'htn', label: 'Tăng huyết áp (SBP > 160 mmHg)', type: 'boolean' },
      { id: 'renal', label: 'Suy thận (Lọc máu, ghép thận hoặc Creatinine > 2.26 mg/dL)', type: 'boolean' },
      { id: 'liver', label: 'Suy gan (Xơ gan hoặc Bilirubin > 2x, AST/ALT > 3x giới hạn trên)', type: 'boolean' },
      { id: 'stroke', label: 'Tiền sử Đột quỵ', type: 'boolean' },
      { id: 'bleeding', label: 'Tiền sử xuất huyết hoặc cơ địa dễ xuất huyết', type: 'boolean' },
      { id: 'inr', label: 'INR không ổn định (thời gian trong ngưỡng điều trị < 60%)', type: 'boolean' },
      { id: 'elderly', label: 'Tuổi > 65', type: 'boolean' },
      { id: 'drugs', label: 'Sử dụng thuốc (NSAIDs, kháng tiểu cầu)', type: 'boolean' },
      { id: 'alcohol', label: 'Lạm dụng rượu (≥ 8 đơn vị/tuần)', type: 'boolean' }
    ],
    calculate: (values) => {
      let score = 0;
      if (values.htn) score += 1;
      if (values.renal) score += 1;
      if (values.liver) score += 1;
      if (values.stroke) score += 1;
      if (values.bleeding) score += 1;
      if (values.inr) score += 1;
      if (values.elderly) score += 1;
      if (values.drugs) score += 1;
      if (values.alcohol) score += 1;

      let interpretation = '';
      let colorClass = '';

      if (score >= 3) {
        interpretation = 'Nguy cơ xuất huyết cao (≥ 3.74 xuất huyết/100 bệnh nhân-năm)';
        colorClass = 'text-red-600';
      } else {
        interpretation = 'Nguy cơ xuất huyết thấp/trung bình';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'corrected-calcium',
    name: 'Canxi hiệu chỉnh (Corrected Calcium)',
    shortName: 'Canxi hiệu chỉnh',
    category: 'Nội tiết',
    specialty: ['Nội khoa', 'Hồi sức', 'Thận học'],
    description: 'Hiệu chỉnh nồng độ Canxi máu ở bệnh nhân có Albumin thấp.',
    whenToUse: 'Sử dụng khi nồng độ Albumin huyết thanh < 4.0 g/dL.',
    pearls: [
      'Canxi gắn kết với Albumin, do đó Albumin thấp làm giảm Canxi toàn phần nhưng Canxi ion hóa có thể bình thường.',
      'Công thức này chỉ là ước tính, Canxi ion hóa là tiêu chuẩn vàng.'
    ],
    formula: 'Canxi đo được + 0.8 × (4.0 - Albumin)',
    references: ['Figge J, et al. J Lab Clin Med. 1991.'],
    creator: 'Figge J et al.',
    contributor: 'tritnq',
    inputs: [
      { id: 'calcium', label: 'Canxi toàn phần', type: 'number', unit: 'mg/dL', placeholder: 'ví dụ: 8.0' },
      { id: 'albumin', label: 'Albumin huyết thanh', type: 'number', unit: 'g/dL', placeholder: 'ví dụ: 3.0' }
    ],
    calculate: (values) => {
      const ca = parseFloat(values.calcium);
      const alb = parseFloat(values.albumin);

      if (!ca || !alb) return { score: '?', interpretation: 'Vui lòng nhập đầy đủ thông tin' };

      const corrected = ca + 0.8 * (4.0 - alb);
      const score = parseFloat(corrected.toFixed(2));

      let interpretation = '';
      let colorClass = '';

      if (score > 10.5) {
        interpretation = 'Tăng Canxi máu (sau hiệu chỉnh)';
        colorClass = 'text-red-600';
      } else if (score < 8.5) {
        interpretation = 'Hạ Canxi máu (sau hiệu chỉnh)';
        colorClass = 'text-blue-600';
      } else {
        interpretation = 'Canxi bình thường (sau hiệu chỉnh)';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, colorClass };
    }
  },
  {
    id: 'anion-gap',
    name: 'Khoảng trống Anion (Anion Gap)',
    shortName: 'Anion Gap',
    category: 'Nội khoa',
    specialty: ['Hồi sức', 'Thận học', 'Cấp cứu'],
    description: 'Tính toán khoảng trống anion để phân loại toan chuyển hóa.',
    whenToUse: 'Đánh giá bệnh nhân có toan chuyển hóa trên khí máu động mạch.',
    pearls: [
      'Anion Gap bình thường là 8 - 12 mEq/L (nếu không tính Kali).',
      'Cần hiệu chỉnh Anion Gap nếu Albumin thấp (giảm 2.5 mEq/L cho mỗi 1 g/dL Albumin giảm).'
    ],
    formula: 'Na - (Cl + HCO3)',
    references: ['Emmett M, Narins RG. Medicine (Baltimore). 1977.'],
    creator: 'Emmett & Narins',
    contributor: 'tritnq',
    inputs: [
      { id: 'na', label: 'Natri (Na+)', type: 'number', unit: 'mEq/L' },
      { id: 'cl', label: 'Clo (Cl-)', type: 'number', unit: 'mEq/L' },
      { id: 'hco3', label: 'Bicarbonate (HCO3-)', type: 'number', unit: 'mEq/L' }
    ],
    calculate: (values) => {
      const na = parseFloat(values.na);
      const cl = parseFloat(values.cl);
      const hco3 = parseFloat(values.hco3);

      if (!na || !cl || !hco3) return { score: '?', interpretation: 'Vui lòng nhập đầy đủ thông tin' };

      const gap = na - (cl + hco3);
      const score = Math.round(gap);

      let interpretation = '';
      let colorClass = '';

      if (score > 12) {
        interpretation = 'Tăng khoảng trống Anion (Toan chuyển hóa tăng AG)';
        colorClass = 'text-red-600';
      } else if (score < 8) {
        interpretation = 'Giảm khoảng trống Anion (Hiếm gặp)';
        colorClass = 'text-blue-600';
      } else {
        interpretation = 'Khoảng trống Anion bình thường';
        colorClass = 'text-green-600';
      }

      return { score, interpretation, colorClass };
    }
  }
];
