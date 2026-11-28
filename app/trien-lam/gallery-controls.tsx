'use client';

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react';
import { Music, Settings } from 'lucide-react';
import type { GalleryMotionSettings } from './gallery-camera';
import styles from './gallery.module.css';

export const defaultGalleryMotion: GalleryMotionSettings = {
  speed: 1,
  sensitivity: 1,
  smoothing: true,
};

const multiplier = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});
const DEFAULT_VOLUME = 55;

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  valueLabel: string;
  onChange: (value: number) => void;
};

function SettingsSlider({ label, min, max, step, value, valueLabel, onChange }: SliderProps) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className={styles.settingsSlider}>
      <span className={styles.settingsLabel}>
        <span>{label}</span>
        <span aria-hidden="true">{valueLabel}</span>
      </span>
      <input
        className={styles.settingsRange}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueLabel}
        style={{ '--range-fill': `${fill}%` } as CSSProperties}
        onChange={event => onChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

export default function GalleryControls({ visible, onMotionChange }: {
  visible: boolean;
  onMotionChange: (settings: GalleryMotionSettings) => void;
}) {
  const [motion, setMotion] = useState(defaultGalleryMotion);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const musicButton = useRef<HTMLButtonElement>(null);
  const autoplay = useRef<AbortController | null>(null);
  const audioOutput = useRef<{ context: AudioContext; gain: GainNode } | null>(null);

  const retryAutoplay = useEffectEvent((event: Event, player: HTMLAudioElement) => {
    if (!event.isTrusted || player !== audio.current || !player.paused) return;
    if (musicButton.current && event.composedPath().includes(musicButton.current)) return;
    if (event instanceof KeyboardEvent && (
      event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.key === 'Tab' || event.key === 'Escape'
    )) return;
    void playMusic(player, true);
  });

  useEffect(() => {
    const player = audio.current;
    if (!player) return;

    const attempt = new AbortController();
    autoplay.current = attempt;
    const { signal } = attempt;
    const retry = (event: Event) => retryAutoplay(event, player);
    document.addEventListener('click', retry, { capture: true, signal });
    document.addEventListener('keydown', retry, { capture: true, signal });
    player.addEventListener('play', () => attempt.abort(), { signal });

    player.volume = DEFAULT_VOLUME / 100;
    void player.play().catch(error => {
      if (signal.aborted || (error instanceof DOMException && error.name === 'NotAllowedError')) return;
      attempt.abort();
      if (!(error instanceof DOMException && error.name === 'AbortError')) setMusicError(true);
    });

    return () => {
      attempt.abort();
      player.pause();
      void audioOutput.current?.context.close().catch(() => undefined);
    };
  }, []);

  function updateMotion(next: GalleryMotionSettings) {
    setMotion(next);
    onMotionChange(next);
  }

  function updateVolume(next: number) {
    setVolume(next);
    const output = audioOutput.current;
    if (output) output.gain.gain.setTargetAtTime(next / 100, output.context.currentTime, .03);
    else if (audio.current) audio.current.volume = next / 100;
  }

  async function playMusic(player: HTMLAudioElement, automatic = false) {
    setMusicError(false);
    try {
      // Route playback through a gain node so the slider controls the track on touch devices too.
      if (!audioOutput.current && typeof AudioContext === 'function') {
        const context = new AudioContext();
        const gain = context.createGain();
        gain.gain.value = volume / 100;
        context.createMediaElementSource(player).connect(gain).connect(context.destination);
        audioOutput.current = { context, gain };
        player.volume = 1;
      }
      const output = audioOutput.current;
      if (!output) player.volume = volume / 100;
      await Promise.all([output?.context.resume(), player.play()]);
    } catch (error) {
      if (audio.current !== player || (error instanceof DOMException && error.name === 'AbortError')) return;
      if (automatic && error instanceof DOMException && error.name === 'NotAllowedError') return;
      player.pause();
      autoplay.current?.abort();
      setMusicError(true);
    }
  }

  function toggleMusic() {
    const player = audio.current;
    if (!player) return;
    autoplay.current?.abort();
    if (player.paused) void playMusic(player);
    else player.pause();
  }

  return (
    <>
      <audio
        ref={audio}
        src="/media/trien-lam/gallery-ambient.mp3"
        preload="none"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setMusicError(true);
        }}
      />
      {visible && (
        <div className={styles.galleryTools}>
          {musicError && <p className={styles.musicError} role="status">Không phát được nhạc nền.</p>}
          <button
            ref={musicButton}
            className={styles.toolButton}
            type="button"
            aria-label="Nhạc nền"
            aria-pressed={playing}
            title={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            onClick={toggleMusic}
          >
            <Music className={styles.musicIcon} size={21} strokeWidth={1.7} aria-hidden="true" />
          </button>
          <button className={styles.toolButton} type="button" aria-label="Cài đặt" title="Cài đặt" popoverTarget="gallery-settings">
            <Settings size={22} strokeWidth={1.65} aria-hidden="true" />
          </button>

          <section className={styles.settingsPanel} id="gallery-settings" popover="auto" aria-labelledby="gallery-settings-title">
            <h2 id="gallery-settings-title">Cài đặt</h2>
            <SettingsSlider
              label="Tốc độ di chuyển" min={.5} max={1.5} step={.05} value={motion.speed}
              valueLabel={multiplier.format(motion.speed) + '×'}
              onChange={speed => updateMotion({ ...motion, speed })}
            />
            <SettingsSlider
              label="Âm lượng" min={0} max={100} step={1} value={volume} valueLabel={volume + '%'}
              onChange={updateVolume}
            />
            <SettingsSlider
              label="Độ nhạy chuột" min={.4} max={1.8} step={.05} value={motion.sensitivity}
              valueLabel={multiplier.format(motion.sensitivity) + '×'}
              onChange={sensitivity => updateMotion({ ...motion, sensitivity })}
            />
            <label className={styles.settingsCheck}>
              Chuyển động mượt
              <input type="checkbox" checked={motion.smoothing} onChange={event => updateMotion({ ...motion, smoothing: event.currentTarget.checked })} />
            </label>
          </section>
        </div>
      )}
    </>
  );
}
