import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./HeroVideo.css";

const FALLBACK_IMAGE = "/images/welcome-mabini.jpg";

// Hero background. Shows the still image, and plays the video on top of it
// when an admin has uploaded one and switched it on in Admin > Hero Video.
export default function HeroVideo() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const { data } = await supabase
        .from("hero_settings")
        .select("video_url, poster_url, video_enabled")
        .eq("id", 1)
        .maybeSingle();

      if (active) setSettings(data);
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const poster = settings?.poster_url || FALLBACK_IMAGE;
  const showVideo = Boolean(settings?.video_enabled && settings?.video_url);

  return (
    <div className="mabini-official-hero__background">
      <img src={poster} alt="Welcome to Mabini, Pangasinan" />

      {showVideo && (
        <video
          key={settings.video_url}
          className="mabini-official-hero__video"
          src={settings.video_url}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
