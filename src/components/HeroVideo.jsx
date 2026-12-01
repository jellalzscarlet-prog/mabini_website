
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./HeroVideo.css";

const FALLBACK_IMAGE = "/images/welcome-mabini.jpg";

export default function HeroVideo() {
  const [settings, setSettings] = useState(null);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("hero_settings")
        .select("video_url, poster_url, video_enabled")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Hero video settings error:", error);
        return;
      }

      if (active) {
        console.log("Hero video settings:", data);
        setSettings(data);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const poster = settings?.poster_url || FALLBACK_IMAGE;

  const showVideo =
    settings?.video_enabled === true &&
    Boolean(settings?.video_url) &&
    !videoError;

  return (
    <div className="mabini-official-hero__background">
      <img
        className="mabini-official-hero__poster"
        src={poster}
        alt="Welcome to Mabini, Pangasinan"
      />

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
          preload="auto"
          aria-hidden="true"
          onError={(event) => {
            console.error(
              "Hero video playback error:",
              event.currentTarget.error
            );
            setVideoError(true);
          }}
        />
      )}
    </div>
  );
}
