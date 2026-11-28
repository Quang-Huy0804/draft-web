'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Mail, QrCode } from 'lucide-react';
import type { Product } from '@/lib/products';
import SiteHeader from './site-header';
import BrandIdentity from './brand-identity';
import FeaturedWorks from './featured-works';
import QuoteDialog from './quote-dialog';
import Modal from './modal';
import { useHomeMotion } from './use-home-motion';
import PotteryHero from './pottery-hero';

const traceQrImage = '/media/bat-trang-trace-qr.png';

const steps = [
  { title: 'Chọn và xử lý đất', photo: 'quy-trinh-chuan-bi-dat.webp', alt: 'Hai bàn tay nhào đất sét', intro: 'Lọc tạp chất và nhào đất đến khi dẻo mịn.', text: 'Đất được chọn, ngâm và lọc để loại bỏ tạp chất. Người thợ nhào đất thật kỹ, chuẩn bị chất liệu dẻo, mịn cho hành trình tạo hình.' },
  { title: 'Tạo hình', photo: 'nghe-nhan-ban-xoay.jpg', alt: 'Người thợ tạo dáng bình trên bàn xoay', intro: 'Vuốt miệng, thân và chân đế trên bàn xoay.', text: 'Đôi tay người thợ nâng niu khối đất trên bàn xoay, định hình miệng, thân và chân đế. Từng chuyển động nhỏ làm nên dáng vẻ của tác phẩm.' },
  { title: 'Phơi sấy', photo: 'quy-trinh-binh-moc.webp', alt: 'Bình đất mộc với những đường vân bàn xoay', intro: 'Hong khô bình mộc, sửa dáng và làm nhẵn bề mặt.', text: 'Sản phẩm được hong khô để giảm độ ẩm, sau đó sửa dáng và làm nhẵn bề mặt. Đây là khoảng nghỉ cần thiết trước khi gốm khoác lên mình hoa văn và sắc men.' },
  { title: 'Trang trí & tráng men', photo: 'nghe-nhan-ve-tay.jpg', alt: 'Đầu cọ vẽ cảnh làng bằng men lam trên thân ấm', intro: 'Vẽ, chạm hoặc đắp hoa văn, rồi phủ một lớp men đều.', text: 'Những nét vẽ men lam, đường chạm khắc hay cánh sen đắp nổi hiện lên dưới bàn tay nghệ nhân. Lớp men được phủ đều để sẵn sàng bước qua lửa.' },
  { title: 'Nung trong lò', photo: 'nghe-nhan-lo-nung.jpg', alt: 'Ngọn lửa bên trong lò gốm bằng gạch', intro: 'Canh lửa để đất chín và men lên đúng sắc.', text: 'Lửa biến đất và men thành gốm. Người thợ theo dõi quá trình nung, điều chỉnh theo đặc tính của từng dòng sản phẩm để sắc men có thể hiện lên trọn vẹn.' },
  { title: 'Hoàn thiện', photo: 'nghe-nhan-men-lam.jpg', alt: 'Bình và bát gốm men lam đã hoàn thiện', intro: 'Kiểm tra sắc men, đường nét và làm sạch tác phẩm.', text: 'Sau khi lò nguội, tác phẩm được kiểm tra, làm sạch và hoàn thiện. Mỗi khác biệt nhỏ về sắc men, đường nét là một dấu ấn của quá trình chế tác thủ công.' },
];

function ProcessPhoto({ item, inDialog = false }: { item: typeof steps[number]; inDialog?: boolean }) {
  return (
    <div className={inDialog ? 'step-modal-photo' : 'process-card-photo'}>
      <Image src={`/media/${item.photo}`} alt={item.alt} fill sizes={inDialog ? '480px' : '(max-width: 640px) 86vw, 550px'} />
    </div>
  );
}

export default function HomePage() {
  const container = useRef<HTMLDivElement>(null);
  useHomeMotion(container);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [story, setStory] = useState<'trace' | 'contact' | null>(null);
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('vcraft-favorites') || '[]');
      if (Array.isArray(saved)) setFavoritesCount(saved.filter(id => typeof id === 'number').length);
    } catch { /* Optional browser storage. */ }
  }, []);
  function openQuote(product: Product | null = null) { setQuoteProduct(product); setQuoteOpen(true); }

  return <div className="home-page" ref={container}>
    <div className="home-scroll-progress" aria-hidden="true" />
    <SiteHeader active="home" onQuote={() => openQuote()} favoritesCount={favoritesCount} />
    <main className="home-main">
      <PotteryHero />

      <div className="home-content">
        <section id="di-san" className="heritage-stage" aria-labelledby="heritage-heading">
          <div className="heritage-section" data-topbar-tone="dark">
            <div className="heritage-visual">
              <Image
                src="/media/bat-trang-heritage-interior.webp"
                alt="Gốm trưng bày bên dưới những vòm đất nung uốn lượn"
                fill
                sizes="100vw"
                loading="eager"
              />
            </div>
            <div className="home-container heritage-copy" id="cau-chuyen">
              <span className="home-eyebrow">DI SẢN LÀNG NGHỀ</span>
              <h2 id="heritage-heading">Bát Tràng <span>Hơn 700 năm gìn giữ hồn gốm</span></h2>
              <p>Nằm bên bờ sông Hồng, Bát Tràng là làng nghề gốm sứ nổi tiếng với lịch sử lâu đời, nơi hội tụ tinh hoa kỹ thuật, thẩm mỹ và văn hóa Việt.</p>
              <Link className="home-text-link" href="/cau-chuyen/">
                Câu chuyện làng gốm <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <div className="home-sections">
          <section className="process-section" id="quy-trinh" aria-labelledby="process-heading" style={{ '--process-count': steps.length } as CSSProperties}>
            <div className="process-stage">
              <div className="home-container process-heading">
                <span className="home-eyebrow">TỪ ĐẤT ĐẾN TÁC PHẨM</span>
                <h2 id="process-heading">Hành trình tạo nên một tác phẩm gốm</h2>
              </div>
              <ol className="home-container process-cards" role="list">
                {steps.map((item, index) => (
                  <li key={item.title} style={{ '--process-index': index } as CSSProperties}>
                    <div className="process-card">
                      <div className="process-card-copy">
                        <span className="process-card-number">{`BƯỚC 0${index + 1} / 0${steps.length}`}</span>
                        <div>
                          <h3>{item.title}</h3>
                          <p>{item.intro}</p>
                          <button type="button" className="home-text-link process-card-action" onClick={() => setStep(index)} aria-label={`Xem bước ${index + 1}: ${item.title}`} aria-haspopup="dialog">
                            Xem công đoạn <ArrowRight size={17} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <ProcessPhoto item={item} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <FeaturedWorks onQuote={openQuote} />

          <div className="home-container discovery-section">
            <section className="discovery-card discovery-card--artisans" id="nghe-nhan" aria-labelledby="artisan-heading">
              <div className="discovery-media">
                <Image
                  src="/media/nghe-nhan-xuong-gom.jpg"
                  alt="Nghệ nhân vẽ hoa văn men lam lên thân bình trong xưởng gốm"
                  fill
                  sizes="(max-width: 720px) 90vw, 52vw"
                />
              </div>
              <div className="discovery-copy">
                <span className="home-eyebrow">CON NGƯỜI BÁT TRÀNG</span>
                <h2 id="artisan-heading">Những người giữ hồn gốm</h2>
                <p>Gặp gỡ những nghệ nhân, những gia đình nhiều thế hệ gắn bó với đất và lửa, đang kể tiếp câu chuyện Bát Tràng hôm nay.</p>
                <Link className="home-button primary" href="/nghe-nhan/">
                  Khám phá nghệ nhân <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </section>

            <section className="discovery-card discovery-card--map" id="ban-do" aria-labelledby="map-heading">
              <div className="discovery-media discovery-map">
                <Image
                  src="/media/bat-trang-village-map.svg"
                  alt="Bản đồ minh họa làng gốm Bát Tràng và dòng sông Hồng"
                  fill
                  sizes="(max-width: 720px) 90vw, 45vw"
                />
                <a className="discovery-media-note" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>
              </div>
              <div className="discovery-copy">
                <span className="home-eyebrow">KHÁM PHÁ THỰC ĐỊA</span>
                <h2 id="map-heading">Bản đồ làng gốm</h2>
                <p>Tìm các xưởng gốm, điểm tham quan và trải nghiệm ngay trong lòng Bát Tràng.</p>
                <Link className="home-button primary" href="/ban-do/">
                  Xem bản đồ <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </section>

            <section className="discovery-card discovery-card--trace" aria-labelledby="trace-heading">
              <div className="discovery-media">
                <div className="trace-photo" role="img" aria-label="Dấu Bát Tràng trên đáy gốm men lam và thẻ mã QR minh họa">
                  <img className="trace-photo-base" src="/media/bat-trang-trace-photo.jpg" alt="" width={1448} height={1086} loading="lazy" />
                  <img className="trace-photo-qr" src={traceQrImage} alt="" width={350} height={350} loading="lazy" />
                </div>
                <span className="discovery-media-note">Mã QR minh họa</span>
              </div>
              <div className="discovery-copy">
                <span className="home-eyebrow">TRUY XUẤT NGUỒN GỐC</span>
                <h2 id="trace-heading">Mỗi tác phẩm, một hành trình</h2>
                <p>Từ khâu chọn đất, tạo hình đến khi ra lò hoàn thiện — khám phá câu chuyện đằng sau mỗi tác phẩm.</p>
                <button type="button" className="home-button primary" onClick={() => setStory('trace')} aria-haspopup="dialog">
                  Xem nguồn gốc <QrCode size={17} aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>

          <section className="home-container bulk-section" aria-labelledby="bulk-heading" data-topbar-tone="dark">
            <div className="bulk-visual" aria-hidden="true">
              <Image
                src="/media/bat-trang-custom-pottery.webp"
                alt=""
                fill
                sizes="89vw"
              />
            </div>
            <div className="bulk-content">
              <span className="home-eyebrow">CHẾ TÁC THEO YÊU CẦU</span>
              <h2 id="bulk-heading">Đặt hàng số lượng lớn</h2>
              <p>Quà tặng doanh nghiệp, in logo hay bộ gốm mang dấu ấn riêng — chia sẻ ý tưởng của bạn để nhận đề xuất từ các xưởng phù hợp tại Bát Tràng.</p>
              <button type="button" className="home-button cream" onClick={() => openQuote()} aria-haspopup="dialog">
                Gửi yêu cầu báo giá <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>

    <footer className="home-footer home-footer--landing">
      <div className="home-container footer-columns">
        <Link href="/" className="home-footer-brand" aria-label="Bát Tràng — Làng Gốm — Trang chủ">
          <BrandIdentity />
        </Link>
        <div>
          <h3>Khám phá</h3>
          <Link href="/tin-tuc/">Tin tức cộng đồng</Link>
          <Link href="/san-pham/">Sản phẩm</Link>
          <Link href="/nghe-nhan/">Nghệ nhân</Link>
          <Link href="/ban-do/">Bản đồ làng nghề</Link>
        </div>
        <div>
          <h3>Câu chuyện</h3>
          <a href="#di-san">Về Bát Tràng</a>
          <a href="#quy-trinh">Quy trình chế tác</a>
          <Link href="/cau-chuyen/">Câu chuyện làng gốm</Link>
        </div>
        <div>
          <h3>Hỗ trợ</h3>
          <button onClick={() => openQuote()}>Yêu cầu báo giá</button>
          <button onClick={() => setStory('contact')}>Liên hệ</button>
          <button onClick={() => setStory('trace')}>Nguồn gốc tác phẩm</button>
        </div>
        <div className="footer-connect">
          <h3>Kết nối với chúng tôi</h3>
          <p>Một cuộc gặp gỡ,<br />một câu chuyện về gốm.</p>
          <button className="footer-contact" onClick={() => openQuote()}><Mail size={16} />Gửi lời nhắn<ArrowRight size={15} /></button>
        </div>
      </div>
    </footer>

    {quoteOpen && <QuoteDialog product={quoteProduct} close={() => setQuoteOpen(false)} />}
    {step !== null && (
      <Modal close={() => setStep(null)} label={`Bước ${step + 1}: ${steps[step].title}`} className="home-story-modal">
        <ProcessPhoto item={steps[step]} inDialog />
        <span className="home-eyebrow">TỪ ĐẤT ĐẾN TÁC PHẨM · 0{step + 1}/0{steps.length}</span>
        <h2>{steps[step].title}</h2>
        <p>{steps[step].text}</p>
        <div className="step-modal-nav">
          <button className="home-text-link" onClick={() => setStep((step + steps.length - 1) % steps.length)}>Bước trước</button>
          <button className="home-text-link" onClick={() => setStep((step + 1) % steps.length)}>Bước tiếp theo<ArrowRight size={17} aria-hidden="true" /></button>
        </div>
      </Modal>
    )}
    {story && <Modal close={() => setStory(null)} label={story === 'trace' ? 'Hành trình tác phẩm' : 'Kết nối với vCraft'} className="home-story-modal">
      <span className="home-eyebrow">LÀNG GỐM BÁT TRÀNG</span>
      <h2>{story === 'trace' ? 'Một tác phẩm, nhiều dấu ấn' : 'Kết nối qua tình yêu gốm'}</h2>
      <p>{story === 'trace' ? 'Mỗi tác phẩm đều đi qua một hành trình: chọn đất, tạo hình, phơi sấy, trang trí, nung và hoàn thiện. Nhật ký chế tác và mã truy xuất riêng sẽ cần được xưởng cung cấp cho từng sản phẩm thực tế. Hiện bạn có thể tìm hiểu sáu bước chế tác trên trang và xem thông tin xưởng trong từng tác phẩm.' : 'Bạn đang tìm một tác phẩm cho góc nhà, một món quà ý nghĩa hay một bộ gốm riêng cho doanh nghiệp? Hãy tạo yêu cầu báo giá, ghi lại mong muốn và tải tệp để gửi cho xưởng. vCraft hiện là bản trải nghiệm local, chưa tiếp nhận lời nhắn trực tuyến.'}</p>
      {story === 'trace' && (
        <figure className="trace-qr-preview">
          <img src={traceQrImage} alt="Mã QR chứa thông tin mẫu gốm men lam Bát Tràng" width={152} height={152} />
          <figcaption>Mã minh họa gốm men lam Bát Tràng</figcaption>
        </figure>
      )}
      {story === 'contact' ? <button className="home-button primary" onClick={() => { setStory(null); openQuote(); }}>Tạo yêu cầu báo giá<ArrowRight size={17} /></button> : <Link className="home-button primary" href="/san-pham/">Khám phá tác phẩm<ArrowRight size={17} /></Link>}
    </Modal>}
  </div>;
}
