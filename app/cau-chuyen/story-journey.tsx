'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react';
import { heroMedia } from '@/lib/hero-media';
import { useStoryMotion } from './story-motion';
import styles from './story.module.css';

const scenes = [
  { id: 'mo-dau', label: 'Mở đầu' },
  { id: 'lang-ben-song', label: 'Cội nguồn' },
  { id: 'ban-tay-nguoi-tho', label: 'Chế tác' },
  { id: 'hoa-van', label: 'Hoa văn' },
  { id: 'sac-men-qua-lua', label: 'Biến đổi' },
  { id: 'tiep-noi', label: 'Tiếp nối' },
];

const clayFrames = [
  { label: 'Nắm đất', alt: 'Hai bàn tay giữ nắm đất ướt giữa bàn xoay' },
  { label: 'Nâng thành', alt: 'Ngón tay nâng thành đất thành một khối trụ rỗng' },
  { label: 'Dáng bình', alt: 'Hai bàn tay vuốt miệng chiếc bình đất vừa thành hình' },
];

const firingFrames = [
  { label: 'Bình mộc', alt: 'Bình đất chưa nung với bề mặt nâu mờ và vân bàn xoay' },
  { label: 'Sau nung', alt: 'Bình gốm sau nung với nền men ngà bóng và hoa sen lam' },
];

const motifs = [
  {
    label: 'Hoa sen',
    photo: '/media/cau-chuyen-qua-lua.webp',
    alt: 'Cánh sen xanh trên thân bình gốm men ngà',
    zoom: styles.lotusPhoto,
    paths: [
      'M120 126C96 111 92 85 120 60C148 85 144 111 120 126Z',
      'M119 127C94 125 73 108 66 79C91 80 111 98 119 127ZM121 127C146 125 167 108 174 79C149 80 129 98 121 127Z',
      'M119 129C89 141 62 129 47 105C74 105 99 113 119 129ZM121 129C151 141 178 129 193 105C166 105 141 113 121 129Z',
      'M120 128C122 151 115 172 108 190M115 172C91 168 74 173 64 184C85 189 103 184 115 172',
    ],
  },
  {
    label: 'Sóng nước',
    photo: '/media/nghe-nhan-dia-ca-chep.webp',
    alt: 'Đường sóng xanh dưới họa tiết cá chép trên đĩa gốm',
    zoom: styles.wavePhoto,
    paths: [
      'M24 142C43 142 49 99 75 99S109 142 134 142S172 91 201 91C194 112 197 128 216 131',
      'M24 155C48 155 57 120 77 120S112 155 135 155C161 155 171 126 185 119',
      'M29 168C51 168 59 140 78 140S111 168 135 168S163 153 172 149',
      'M57 82C67 74 79 72 90 76M166 89C176 77 190 73 203 76',
    ],
  },
  {
    label: 'Men lam',
    photo: '/media/nghe-nhan-ve-tay.jpg',
    alt: 'Đầu cọ vẽ cảnh làng bằng màu lam trên thân ấm gốm',
    zoom: styles.cobaltPhoto,
    paths: [
      'M30 147L65 115L89 130L135 76L175 123L191 112L210 141',
      'M121 92L133 99L145 90M65 115L68 131L84 127M135 76L128 60',
      'M31 154C73 142 85 168 126 155S176 154 207 150',
      'M46 174C78 167 94 177 118 174M136 175C151 169 169 169 184 172',
    ],
  },
];

function OpeningVideo({ src }: { src: string }) {
  const film = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = film.current;
    if (!video) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.15) video.pause();
      else if (!userPaused.current) void video.play().catch(() => {});
    }, { threshold: 0.15 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [failed]);

  function togglePlayback() {
    const video = film.current;
    if (!video) return;
    userPaused.current = !video.paused;
    if (userPaused.current) video.pause();
    else void video.play().catch(() => {});
  }

  if (failed) return null;
  const action = playing ? 'Tạm dừng video' : 'Phát video';

  return (
    <>
      <video
        className={styles.openingVideo}
        data-ready={ready}
        ref={film}
        src={src}
        poster={heroMedia.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        disablePictureInPicture
        onPlaying={() => { setReady(true); setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <button type="button" className={styles.videoToggle} aria-label={action} title={action} onClick={togglePlayback}>
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </>
  );
}

function StoryOpening() {
  const [source, setSource] = useState('');

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = window.matchMedia('(max-width: 820px)');
    const sync = () => setSource(motion.matches ? '' : mobile.matches ? heroMedia.mobileVideo : heroMedia.video);
    sync();
    motion.addEventListener('change', sync);
    mobile.addEventListener('change', sync);
    return () => {
      motion.removeEventListener('change', sync);
      mobile.removeEventListener('change', sync);
    };
  }, []);

  return (
    <section id="mo-dau" className={styles.opening} aria-labelledby="story-title" data-story-scene data-topbar-tone="dark" tabIndex={-1}>
      <div className={styles.openingStage} data-story-stage>
        <div className={styles.openingMedia}>
          <Image src={heroMedia.poster} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" />
          {source && <OpeningVideo key={source} src={source} />}
        </div>
        <div className={`home-container ${styles.openingCopy}`}>
          <div data-opening-title>
            <SceneLabel index={0} />
            <h1 id="story-title" className="hero-title">Đất làng,<br /><em>lửa nghề.</em></h1>
            <p>Câu chuyện làng gốm Bát Tràng</p>
          </div>
          <a className="home-button cream" href="#lang-ben-song">
            Bắt đầu hành trình <ArrowDown size={17} strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function SceneLabel({ index }: { index: number }) {
  return (
    <p className={`home-eyebrow ${styles.sceneLabel}`}>
      <span>0{index + 1}</span> {scenes[index].label}
    </p>
  );
}

function FrameChoices({ label, choices, selected, select, controls }: {
  label: string;
  choices: readonly { label: string }[];
  selected: number;
  select: (index: number) => void;
  controls: string;
}) {
  return (
    <div className={styles.choices} role="group" aria-label={label}>
      {choices.map((choice, index) => (
        <button
          key={choice.label}
          type="button"
          className="home-button outline"
          aria-pressed={selected === index}
          aria-controls={controls}
          onClick={() => select(index)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}

function PhotoSequence({ id, src, frames, selected }: {
  id: string;
  src: string;
  frames: readonly { alt: string }[];
  selected: number;
}) {
  return (
    <div id={id} className={styles.sequenceFrame}>
      {frames.map(({ alt }, index) => (
        <div
          key={alt}
          role="img"
          aria-label={alt}
          aria-hidden={selected !== index}
          data-visible={selected === index}
          className={styles.sequencePhoto}
          style={{
            backgroundImage: `url(${src})`,
            backgroundSize: `${frames.length * 100}% 100%`,
            backgroundPosition: `${index / (frames.length - 1) * 100}% center`,
          }}
        />
      ))}
    </div>
  );
}

export default function StoryJourney() {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [clay, setClay] = useState(0);
  const [firing, setFiring] = useState(0);
  const [motif, setMotif] = useState(0);
  const ornament = motifs[motif];
  useStoryMotion(root, setScene, setClay, setFiring);

  return (
    <main ref={root} className={styles.journey}>
      <StoryOpening />

      <nav id="muc-luc" className={styles.index} aria-label="Các phân cảnh" data-story-index tabIndex={-1}>
        <ol className="home-container">
          {scenes.map(({ id, label }, index) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={scene === index ? 'location' : undefined}>
                <span aria-hidden="true">0{index + 1}</span><span>{label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section id="lang-ben-song" className={styles.village} aria-labelledby="village-title" data-story-scene tabIndex={-1}>
        <div className={`home-container ${styles.villageInner}`}>
          <div className={styles.villageCopy}>
            <SceneLabel index={1} />
            <h2 id="village-title">Một làng gốm<br />bên sông Hồng</h2>
            <p>Sau những mái ngói và ngõ gạch sát bờ sông, nhịp bàn xoay vọng ra từ các gian xưởng.</p>
            <Link href="/ban-do/" className="home-text-link">Xem bản đồ làng nghề <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className={styles.villageViews}>
            <figure className={styles.villageLandscape}>
              <Image src="/media/cau-chuyen-lang-ben-song.webp" alt="Mái ngói và ngõ gạch của làng gốm bên dòng sông Hồng trong sương sớm" fill sizes="(max-width: 820px) 90vw, 61vw" data-village-landscape />
            </figure>
            <figure className={styles.villageDetail} data-village-detail>
              <Image src="/media/nghe-nhan-mai-ngoi.webp" alt="Đầu mái ngói cong sau nhành hoa trắng" fill sizes="(max-width: 820px) 40vw, 24vw" />
            </figure>
          </div>
        </div>
      </section>

      <section id="ban-tay-nguoi-tho" className={styles.shaping} aria-labelledby="shaping-title" data-story-scene data-topbar-tone="dark" tabIndex={-1}>
        <div className={styles.sequenceStage} data-story-stage>
          <div className={`home-container ${styles.sequenceInner}`}>
            <div className={styles.sequenceCopy}>
              <SceneLabel index={2} />
              <h2 id="shaping-title">Từ nắm đất<br /> đến hình hài</h2>
              <p>Bàn xoay giữ nhịp. Dưới các đầu ngón tay, khối đất dần mở miệng, nâng vai và đứng thành bình.</p>
              <Link href="/#quy-trinh" className="home-text-link">Xem quy trình chế tác <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <figure className={styles.sequenceFigure}>
              <PhotoSequence id="tao-hinh-anh" src="/media/cau-chuyen-tao-hinh.webp" frames={clayFrames} selected={clay} />
              <figcaption>
                <FrameChoices label="Các khoảnh khắc tạo hình" choices={clayFrames} selected={clay} select={setClay} controls="tao-hinh-anh" />
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="hoa-van" className={styles.ornament} aria-labelledby="ornament-title" data-story-scene tabIndex={-1}>
        <div className={`home-container ${styles.ornamentInner}`}>
          <div className={styles.ornamentCopy}>
            <SceneLabel index={3} />
            <h2 id="ornament-title">Những nét vẽ<br />mang hồn gốm</h2>
            <p>Một cánh sen, một gợn sóng. Độ đậm nhạt của nét cọ lưu lại dấu tay người vẽ.</p>
            <FrameChoices label="Chọn hoa văn để xem gần" choices={motifs} selected={motif} select={setMotif} controls="chi-tiet-hoa-van" />
          </div>
          <figure id="chi-tiet-hoa-van" className={styles.ornamentFigure}>
            <div className={styles.ornamentWindow} data-ornament-photo>
              <Image src={ornament.photo} alt={ornament.alt} fill sizes="(max-width: 820px) 90vw, 58vw" className={ornament.zoom} />
            </div>
            <div className={styles.inkCard} data-ornament-ink aria-hidden="true">
              <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                {ornament.paths.map(path => <path key={path} d={path} pathLength={1} />)}
              </svg>
            </div>
          </figure>
        </div>
      </section>

      <section id="sac-men-qua-lua" className={styles.firing} aria-labelledby="firing-title" data-story-scene data-topbar-tone="dark" tabIndex={-1}>
        <div className={styles.sequenceStage} data-story-stage>
          <div className={styles.kilnGlow} aria-hidden="true" data-kiln-glow />
          <div className={`home-container ${styles.sequenceInner}`}>
            <div className={styles.sequenceCopy}>
              <SceneLabel index={4} />
              <h2 id="firing-title">Qua lửa,<br /> thành tác phẩm</h2>
              <p>Khi cửa lò mở, lớp men bắt ánh sáng. Trên thân bình, sắc lam hiện ra theo từng nét cọ.</p>
            </div>
            <figure className={styles.sequenceFigure}>
              <PhotoSequence id="qua-lua-anh" src="/media/cau-chuyen-qua-lua.webp" frames={firingFrames} selected={firing} />
              <figcaption>
                <FrameChoices label="So sánh chiếc bình trước và sau nung" choices={firingFrames} selected={firing} select={setFiring} controls="qua-lua-anh" />
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="tiep-noi" className={styles.family} aria-labelledby="family-title" data-story-scene tabIndex={-1}>
        <div className={`home-container ${styles.familyInner}`}>
          <div className={styles.familyCopy}>
            <SceneLabel index={5} />
            <h2 id="family-title">Ngọn lửa được<br />trao truyền</h2>
            <p>Người đi trước đặt cọ vào tay người đến sau. Câu chuyện làng gốm tiếp tục trong những gian xưởng ấy.</p>
            <Link href="/nghe-nhan/" className="home-button primary">Khám phá nghệ nhân <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <figure className={styles.familyPortrait} role="img" aria-label="Nghệ nhân lớn tuổi hướng dẫn người thợ trẻ vẽ hoa sen trên bình gốm">
            <div className={styles.familyLeft} data-family-portrait aria-hidden="true" />
            <div className={styles.familyRight} data-family-portrait aria-hidden="true" />
          </figure>
        </div>
        <p className={`home-container ${styles.imageNote}`}>Hình ảnh minh họa làng nghề và quá trình làm gốm.</p>
      </section>
    </main>
  );
}
