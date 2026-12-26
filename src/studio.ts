import { unlockAudio } from "./audio";
// Play once per page load. The title screen remains available on codec or network failure.
export function studio(onFinish: () => void, volume: number) {
  const screen = document.getElementById("studio")!;
  const movie = screen.querySelector("video")!;
  const sound = screen.querySelector<HTMLButtonElement>(".unmute")!;
  const skip = screen.querySelector<HTMLButtonElement>(".skip")!;
  let done = false;
  const timer = window.setTimeout(finish, 10000);
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    movie.pause();
    screen.remove();
    onFinish();
  }
  movie.volume = volume;
  const reveal = () => {
    if (!done) movie.style.visibility = "visible";
  };
  if (typeof movie.requestVideoFrameCallback === "function")
    movie.requestVideoFrameCallback(reveal);
  else movie.addEventListener("playing", reveal, { once: true });
  movie.onended = finish;
  movie.onerror = finish;
  skip.onclick = finish;
  sound.onclick = () => {
    unlockAudio();
    movie.muted = false;
    if (movie.volume === 0) movie.volume = 0.4;
    movie
      .play()
      .then(() => (sound.hidden = true))
      .catch(finish);
  };
  movie.play().catch(() => {
    if (done) return;
    movie.muted = true;
    sound.hidden = false;
    movie.play().catch(() => {
      sound.textContent = "Reproduzir";
    });
  });
  return finish;
}
