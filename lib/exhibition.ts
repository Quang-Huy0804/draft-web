export const museumName = 'Bát Tràng Museum';
export const museumArtisan = 'Vũ Đức Thắng';

export type ExhibitPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

type ExhibitDetails = {
  slug: string;
  title: string;
  dimensions: string;
  technique: string;
  finish: string;
  intro?: string;
  description: readonly string[];
  award?: string;
};

export type Exhibit = ExhibitDetails & {
  thumbnail: string;
  sourceUrl: string;
  photos: readonly [ExhibitPhoto, ...ExhibitPhoto[]];
};

type PhotoRecord = readonly [width: number, height: number, alt: string];

const records: (ExhibitDetails & { photos: readonly [PhotoRecord, ...PhotoRecord[]] })[] = [
  {
    slug: "bo-thong-phong-canh-3-mien",
    title: "Bộ thống phong cảnh ba miền",
    dimensions: "Cao 62–95 cm, rộng 61–94 cm",
    technique: "Vuốt tay, khắc chìm, chồng màu",
    finish: "Men nhiều màu",
    intro: "Bộ thống 9 cái vẽ phong cảnh 3 miền",
    description: [
      "Bộ thống kích thước lớn khắc hoạ 6 phong cảnh nổi tiếng ở Việt Nam từ Bắc tới Nam: Văn miếu Quốc Tử Giám, Hồ Gươm, Chùa Một Cột, Đền Hùng, cố đô Huế, chợ Bến Thành. Cùng nghi lễ Vinh quy bái tổ thể hiện hình ảnh những người đỗ đạt cao về làng bái tạ tổ tiên thầy dạy và cha mẹ. Những cảnh đẹp, nét văn hoá cao quý và những hình ảnh bình dị đơn sơ của làng quê Việt Nam được nghệ nhân thể hiện tài tình qua những nét khắc trên gốm và được phủ những lớp men màu lớp chồng lớp lên nhau tạo hiệu ứng độ sâu về không gian của tác phẩm, một kĩ thuật riêng có, thể hiện sự sáng tạo của nghệ nhân trên chất liệu gốm truyền thống.",
      "*Thống: đồ bằng sành sứ, hình như cái chum tròn, miệng rộng, giữa thân phình to, mặt ngoài thường có tráng men và vẽ hình trang trí, thường dùng để chứa nước hay trồng cây cảnh.",
    ],
    award: "Tác phẩm đạt giải tại Triển lãm mỹ thuật ứng dụng toàn quốc lần thứ II (2009)",
    photos: [
      [900, 750, "Một chiếc thống khắc cảnh cố đô Huế"],
      [1200, 778, "Cảnh làng trên thân thống"],
      [741, 650, "Họa tiết sen cá"],
      [741, 503, "Chi tiết phong cảnh Huế"],
      [900, 750, "Chiếc thống khắc phong cảnh làng quê"],
      [900, 750, "Chiếc thống với cảnh vinh quy bái tổ"],
      [900, 750, "Chiếc thống trang trí sen cá"],
      [900, 750, "Một chiếc thống khắc cảnh Huế"],
      [900, 750, "Chiếc thống trang trí cảnh Hà Nội, Huế và Sài Gòn"],
      [900, 750, "Chiếc thống có phong cảnh Huế trên nền men sẫm"],
      [900, 750, "Cảnh vinh quy bái tổ trên nền men sáng"],
      [900, 750, "Chiếc thống khắc phong cảnh Hà Nội"],
    ],
  },
  {
    slug: "tranh-tu-qui-dap-noi",
    title: "Tranh tứ quý đắp nổi",
    dimensions: "Cao 74 cm, rộng 43 cm",
    technique: "Đắp nổi",
    finish: "Nâu",
    intro: "Bộ tranh tứ quý gồm bốn bức hoạ cảnh bốn mùa với những loài cây hoa tùng, trúc, cúc, mai đặc trưng.",
    description: [
      "Tranh tứ quý trong văn hoá phương đông tượng trưng cho sự đầy đủ, niềm hạnh phúc và sự vĩnh cửu được nghệ nhân dùng nghệ thuật đắp nổi trên gốm tái hiện lại sinh động dư vị của bốn mùa trong năm.",
    ],
    award: "Danh hiệu Nghệ nhân Hà Nội (2003) do UBND thành phố Hà Nội phong tặng",
    photos: [
      [959, 1440, "Một bức tranh trong bộ tứ quý trong khung gỗ"],
      [1200, 778, "Cành trúc đắp nổi trên nền tranh gốm"],
      [741, 650, "Cận cảnh một bức tranh gốm đắp nổi"],
      [741, 503, "Bông hoa và lá được đắp nổi"],
      [708, 459, "Chi tiết khối hoa cúc"],
      [959, 1440, "Bức thứ hai trong bộ tranh tứ quý"],
      [959, 1440, "Bức thứ ba trong bộ tranh tứ quý"],
      [959, 1440, "Bức thứ tư trong bộ tranh tứ quý"],
    ],
  },
  {
    slug: "choe-gom-vinh-qui-bai-to",
    title: "Chóe gốm Vinh quy bái tổ",
    dimensions: "Cao 60 cm, rộng 42 cm",
    technique: "Vuốt tay, khắc chìm, chồng màu",
    finish: "Men nhiều màu",
    intro: "Nghi lễ Vinh quy bái tổ thể hiện hình ảnh những người đỗ đạt cao về làng bái tạ tổ tiên thầy dạy và cha mẹ.",
    description: [
      "Những nét văn hoá cao quý của văn hoá truyền thống Việt Nam được nghệ nhân thể hiện tài tình qua những nét khắc trên hình dáng của choé gốm cổ và được phủ những lớp men màu hiện đại lớp chồng lớp lên nhau tạo hiệu ứng độ sâu về không gian của tác phẩm. Đây là một kĩ thuật riêng, thể hiện sự sáng tạo của nghệ nhân trên chất liệu gốm truyền thống.",
      "*Choé là một chiếc hũ có nắp đậy. Đây là vật dụng thường xuất hiện trong các gia đình khá giả, quan lại và địa chủ ngày xưa.",
    ],
    photos: [
      [1043, 1440, "Toàn cảnh chóe Vinh quy bái tổ có nắp"],
      [1200, 778, "Cảnh vinh quy trên thân chóe"],
      [741, 650, "Nắp chóe và vai chóe phủ men"],
      [741, 503, "Hoa văn viền trên chân chóe"],
    ],
  },
  {
    slug: "doi-giay-gom",
    title: "Đôi giày gốm",
    dimensions: "Cao 47,5 cm, rộng 17 cm",
    technique: "Tạo hình, khắc chìm, vẽ tay",
    finish: "Men nhiều màu, có phiên bản kết hợp kim loại",
    intro: "12 Chiếc Giày (bốt) cao bằng gốm với nhiều chất liệu, màu men kết hợp",
    description: [
      "Giày gốm được làm từng chiếc một, với hình dáng như một chiếc bốt thời hiện đại nhưng trang trí những hoa văn cổ truyền, tạo nên sự kết hợp độc đáo. Ấn tượng với sự độc đáo của tác phẩm này, tổ chức kỉ lục Guiness Việt Nam đã cấp bằng công nhận đây là đôi giày gốm lớn nhất cả nước (2013). Đôi giầy trang trí hình hoa đào, miệng giày được bọc đồng, đế giầy bọc họa tiết hình lá. Để sáng tạo ra hai chiếc giày như vậy, nghệ nhân Vũ Đức Thắng cần tới 6 tháng kỳ công.",
      "Ngoài đôi giày được công nhận kỷ lục này, bộ 12 chiếc giày gốm được khắc, vẽ, chồng màu men, kết hợp nhiều màu sắc, chất liệu từ các nghề thủ công khác nhau (gốm với nghệ thuật khắc đồng, nạm bạc, nghệ thuật làm hoa khô…)",
      "*Những đôi giày gốm được phát triển trên ý tưởng gốm kết hợp với thời trang của Giám đốc sáng tạo Hà Đỗ (Tạp chí Đẹp) cho triển lãm nghệ thuật trong không gian của sự kiện thời trang Đẹp Fashion Show 10 (2011).",
    ],
    award: "kỉ lục Guiness Việt Nam đã cấp bằng công nhận đây là đôi giày gốm lớn nhất cả nước (2013)",
    photos: [
      [960, 1440, "Hai chiếc bốt gốm men xanh ngọc"],
      [1200, 778, "Cận cảnh phần mũi và gót giày gốm"],
      [741, 503, "Ảnh tư liệu đen trắng về giày gốm"],
      [741, 650, "Họa tiết cúc và dây trên thân giày"],
      [960, 1440, "Nghệ nhân Vũ Thắng bên tác phẩm giày gốm"],
      [960, 1440, "Giày men xanh đồng trang trí hoa sen và hạt gỗ"],
      [960, 1440, "Giày gốm men nâu trang trí kén tằm"],
      [960, 1440, "Giày gốm men xanh đồng nạm bạc"],
      [960, 1440, "Ảnh tư liệu đen trắng của những chiếc bốt"],
      [960, 1440, "Đôi giày men nâu giả đồng"],
    ],
  },
  {
    slug: "cap-cay-den-doi-mac",
    title: "Cặp cây đèn đời Mạc",
    dimensions: "Cao 150 cm, rộng 60 cm và cao 100 cm, rộng 40 cm",
    technique: "Vuốt tay, tạo hình, đắp nổi",
    finish: "Men xanh vân đá",
    intro: "Cặp cây đèn đời Mạc men vân đá.",
    description: [
      "Những nghiên cứu của nghệ nhân trên những tác phẩm gốm cổ, được phục dựng lại theo một cảm nhận mới.",
    ],
    photos: [
      [1137, 1440, "Hai cây đèn men vân đá"],
      [1200, 778, "Chi tiết đầu cây đèn đắp nổi"],
      [741, 650, "Hoa văn nổi trên phần thân đèn"],
      [741, 503, "Chi tiết các tầng chân đèn"],
      [632, 498, "Ảnh đối chiếu mẫu cây đèn trong hồ sơ Bảo tàng"],
    ],
  },
  {
    slug: "chim-so-long",
    title: "Chim sổ lồng",
    dimensions: "Cao 40 cm, rộng 20 cm",
    technique: "Vuốt tay, tạo hình",
    finish: "Nâu",
    intro: "Cặp lồng chim bằng gốm",
    description: [
      "Nghệ nhân tạo hình 2 chiếc lồng chim bằng gốm, một chiếc đóng kín và một chiếc lồng để mở chim đậu bên ngoài, muốn đề cao ý nghĩa của sự tự do, phóng khoáng. Tác phẩm được làm trong 1 tháng bằng tay với những nan lồng được tạo hình khéo léo như những chiếc nan tre thật. Điều chính ông cũng không ngờ tới đó là khi nung ở nhiệt độ 1250 độ, những chiếc nan lồng mềm như sợi bún và có độ lún tự nhiên, vô tình tạo nên một tạo hình thú vị, làm mạnh thêm ý nghĩa của tác phẩm ban đầu. Một tác phẩm mà cái đẹp và ý nghĩa của nó như một món quà người nghệ nhân được ban tặng.",
    ],
    photos: [
      [960, 1440, "Lồng chim dáng cong trong bộ Chim sổ lồng"],
      [1200, 778, "Cận cảnh đỉnh lồng chim bằng gốm"],
      [741, 650, "Hình chim đậu trên cành"],
      [741, 503, "Các nan lồng gốm nhìn gần"],
      [1200, 900, "Tạo hình cành cây và chim"],
      [1200, 900, "Chiếc lồng chim gốm còn lại"],
    ],
  },
  {
    slug: "bo-doi-binh-rong-dap-noi",
    title: "Bộ đôi bình rồng đắp nổi",
    dimensions: "Cao 100 cm, rộng 80 cm",
    technique: "Vuốt tay, đắp nổi",
    finish: "Nâu",
    intro: "Cặp bình được đắp nổi các địa danh nổi tiếng của Hà Nội và các cuộc kháng chiến lừng lẫy của Việt Nam.",
    description: [
      "Tác phẩm được thực hiện nhân kỷ niệm 1000 năm Thăng Long, Hà Nội.",
    ],
    photos: [
      [960, 1440, "Bình rồng số 1"],
      [1200, 778, "Cận cảnh rồng đắp nổi trên vai bình"],
      [741, 650, "Hình địa danh đắp nổi trên thân bình"],
      [741, 503, "Chi tiết kiến trúc đắp nổi"],
      [960, 1440, "Bình rồng số 2"],
    ],
  },
  {
    slug: "chuong-vai-tu-phuong",
    title: "Chuông vái tứ phương",
    dimensions: "Cao 60 cm, rộng 32 cm",
    technique: "Vuốt tay, tạo hình, đắp nổi",
    finish: "Nâu",
    intro: "Chuông được nghệ nhân tạo hình theo ý nghĩa một câu tục ngữ dân gian.",
    description: [
      "“Có bệnh thì vái tứ phương” với ước muốn tìm kiếm may mắn, hy vọng trong những hoàn cảnh khó khăn, hiểm nghèo.",
    ],
    photos: [
      [959, 1440, "Toàn cảnh Chuông vái tứ phương"],
      [741, 650, "Hoa văn và lỗ nhỏ trên thân chuông gốm"],
      [741, 503, "Các hình người ở chân chuông"],
    ],
  },
  {
    slug: "tuong-phat-ba-quan-am",
    title: "Tượng Phật bà Quan Âm",
    dimensions: "Cao 50 cm, rộng 30 cm",
    technique: "Vuốt tay, tạo hình, đắp nổi",
    finish: "Nâu",
    intro: "Tượng Phật bà Quan Âm lá đề",
    description: [
      "Hình ảnh Phật bà quan âm là một trong những hình ảnh đại diện cho Phật giáo Việt Nam để thể hiện ước mong của con người về một cuộc sống an lành, tâm can thanh tịnh và bình tĩnh. Đó cũng không nằm ngoài ý nghĩa và nguồn gốc cho những sáng tạo của người nghệ nhân với những tác phẩm mang tính biểu tượng cao.",
    ],
    photos: [
      [1033, 1440, "Toàn cảnh tượng Quan Âm dáng lá đề"],
      [741, 650, "Cận cảnh hình Quan Âm ở giữa lá đề"],
      [741, 503, "Hoa văn trên nền lá đề"],
    ],
  },
  {
    slug: "chum-gom-mau-lam",
    title: "Chum gốm màu lam",
    dimensions: "Cao 48 cm, rộng 36 cm",
    technique: "Vuốt tay, khắc chìm",
    finish: "Men lam",
    intro: "Chum gốm cỡ lớn, men lam khắc cây tùng chim hạc",
    description: [
      "Để có được sắc lam như thế, nhiều những lớp men khác nhau được chồng lên rất hài hoà, cùng những nét khắc mềm mại tạo nên một tổng thể cuốn hút có chiều sâu về không gian và hết sức tinh tế.",
    ],
    photos: [
      [1103, 1440, "Toàn cảnh chum gốm màu lam"],
      [741, 650, "Hình khắc trên thân chum men lam"],
      [741, 503, "Miệng và vai chum men lam"],
    ],
  },
  {
    slug: "binh-ty-ba-khac-chim",
    title: "Bình tỳ bà khắc chìm",
    dimensions: "Cao 110 cm, rộng 65 cm",
    technique: "Vuốt tay, khắc chìm",
    finish: "Men đá nâu tím",
    intro: "Bình tỳ bà khắc tứ linh, bốn linh vật tương trung cho nguyên tố tạo thành trời đất theo quan niệm của người xưa (lửa, nước, đất và gió)",
    description: [
      "Tứ Linh chính là bốn loài linh vật, chúng có mặt trong văn hóa của nhiều nước phương Đông. Hình ảnh Long – Ly – Quy – Phượng được khắc chìm trên bình gốm khổ lớn mô phỏng hình dáng cây đàn tỳ bà, được phủ lớp men đá. Hoạ tiết ý nghĩa và màu men độc đáo tạo nên một tổng thể hài hoà.",
    ],
    award: "giải Tinh hoa Việt Nam tại ngày Hội hàng thủ công mỹ nghệ và sản phẩm văn hóa tại Festval Huế (2004)",
    photos: [
      [960, 1440, "Toàn cảnh bình tỳ bà phủ men đá"],
      [741, 650, "Cận cảnh các nét khắc tứ linh"],
      [741, 503, "Cổ bình và hoa văn trên vai"],
    ],
  },
  {
    slug: "lu-huong-doi-nha-mac",
    title: "Lư hương đời nhà Mạc",
    dimensions: "Cao 95 cm, rộng 78 cm",
    technique: "Vuốt tay, tạo hình, đắp nổi",
    finish: "Men xanh vân đá",
    intro: "Lư hương đời nhà Mạc men vân đá",
    description: [
      "Những nghiên cứu của nghệ nhân trên những tác phẩm gốm cổ, được phục dựng lại theo một cảm nhận mới.",
    ],
    photos: [
      [1047, 1440, "Toàn cảnh lư hương men vân đá"],
      [741, 650, "Họa tiết đắp nổi trên thân lư"],
      [741, 503, "Quai và miệng lư hương"],
      [864, 479, "Ảnh đối chiếu mẫu lư hương trong hồ sơ Bảo tàng"],
    ],
  },
  {
    slug: "dia-khac-canh-que",
    title: "Đĩa khắc cảnh quê",
    dimensions: "Đường kính 50 cm",
    technique: "Vuốt tay, khắc chìm, chồng màu",
    finish: "Men nhiều màu",
    intro: "Đĩa bày cỡ lớn khắc phong cảnh quê",
    description: [
      "Màu men đặc trưng của nghệ nhân, phong cảnh quê hương giản dị mộc mạc, đĩa này vừa để bày hoặc treo dựng như một bức tranh.",
    ],
    photos: [
      [1440, 960, "Đĩa gốm tròn khắc cảnh làng quê"],
    ],
  },
  {
    slug: "lo-dap-nha",
    title: "Lọ đắp nhà",
    dimensions: "Cao 90 cm, rộng 46 cm",
    technique: "Vuốt tay, đắp nổi, chồng màu",
    finish: "Men nhiều màu",
    intro: "Lọ đắp hình khối nhà",
    description: [
      "Dáng lọ cổ được nghệ nhân sáng tạo đắp thêm chi tiết hiện đại. Sự chuyển màu men từ dưới lên tạo những sắc men khi kết hợp với những ánh sáng khác nhau lại mang đến một sắc độ mới, một cảm nhận mới",
    ],
    photos: [
      [1080, 1440, "Toàn cảnh lọ gốm đắp hình nhà"],
      [1200, 778, "Khối nhà gốm đắp quanh vai lọ"],
      [741, 650, "Chi tiết chuyển sắc xanh trên thân lọ"],
      [741, 503, "Men đỏ nâu chuyển màu trên cổ lọ"],
    ],
  },
  {
    slug: "chum-men-do-khac-rong",
    title: "Chum men đỏ khắc rồng",
    dimensions: "Cao 85 cm, rộng 52 cm",
    technique: "Vuốt tay, khắc chìm",
    finish: "Men đỏ",
    intro: "Chum gốm cỡ lớn, men đỏ, được khắc chìm hoạt tiết rồng và mây.",
    description: [
      "Rất khó để làm được màu men đỏ với sắc độ như thế này. Trong cuộc đời làm gốm của nghệ nhân, đây là tác phẩm khổ lớn duy nhất có màu đỏ mà ông cực kỳ tâm đắc. “Đó thực sự là một sự may mắn, một món quà”",
    ],
    photos: [
      [1080, 1440, "Toàn cảnh chum men đỏ khắc rồng"],
      [741, 650, "Cận cảnh rồng khắc chìm trên vai chum đỏ"],
      [741, 503, "Nét khắc trên nền men đỏ"],
    ],
  },
  {
    slug: "lo-loc-binh-2-dau-voi",
    title: "Lọ lộc bình hai đầu voi",
    dimensions: "Cao 113 cm, rộng 43 cm",
    technique: "Vuốt tay, khắc chìm, đắp nổi, chồng màu",
    finish: "Men nhiều màu",
    intro: "Dáng lọ lộc bình cao cổ với điểm nhấn là 2 đầu voi.",
    description: [
      "Sáng tạo của người nghệ nhân trên những dáng bình cổ. Tác phẩm là sự kết hợp nhiều kĩ thuật làm gốm: khắc chìm, đắp nổi, tạo hình và chồng màu bằng nhiều lớp men. Dáng bình cổ, hoạt tiết cổ nhưng lại mang hơi thở hiện đại.",
    ],
    photos: [
      [960, 1440, "Toàn cảnh lọ lộc bình hai đầu voi"],
      [741, 650, "Cận cảnh một đầu voi đắp nổi"],
      [741, 503, "Chi tiết hoa văn trên thân lọ"],
    ],
  },
  {
    slug: "ca-chep-doi-xung",
    title: "Cặp cá chép đối xứng",
    dimensions: "Cao 19 cm, rộng 20 cm, dài 45 cm",
    technique: "Tạo hình",
    finish: "Men xanh lam và xanh ngọc",
    description: [
      "Hình ảnh cá chép xuất hiện nhiều trong văn hoá phương Đông nói chung và văn hoá Việt Nam nói riêng, biểu tượng cho may mắn, sự bền bỉ và thành công.",
      "Tạo hình cá chép với những đường nét uốn lượn uyển chuyển như đang bơi trong nước là một sáng tạo của nghệ nhân dựa trên hình ảnh mảng tính biểu tượng cao của văn hoá dân gian.",
    ],
    award: "đạt giải Cuộc thi thiết kế mẫu sản phẩm thủ công mỹ nghệ Thành phố Hà Nội (2014)",
    photos: [
      [1440, 853, "Hai cá chép gốm men xanh đặt đối xứng"],
    ],
  },
];

export const exhibits: Exhibit[] = records.map(({ photos: [lead, ...additional], ...details }) => {
  const base = '/media/trien-lam/bat-trang-museum/' + details.slug;
  const photo = ([width, height, alt]: PhotoRecord, index: number): ExhibitPhoto => ({
    src: base + '-' + String(index + 1).padStart(2, '0') + '.webp',
    width,
    height,
    alt,
  });
  return {
    ...details,
    thumbnail: base + '-thumb.webp',
    sourceUrl: 'https://battrang.museum/collection/' + details.slug + '/',
    photos: [photo(lead, 0), ...additional.map((entry, index) => photo(entry, index + 1))],
  };
});
