/** The cover picture, full screen and clear, behind a landing screen. Its logo is at the top, just right of the centre (52%), so that part always shows, on phones too. */
export default function LandingBackdrop({ src }: { src: string }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-black">
      <img src={src} alt="" className="h-full w-full object-cover object-[52%_0%]" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />
    </div>
  );
}
