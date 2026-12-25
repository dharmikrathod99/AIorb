const MASCOT_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260713_234424_b1332b69-2e69-4302-8dbc-40f86846afbd.mp4'

export function MascotCharacter({
  className = 'h-[220px] w-[180px] sm:h-[260px] sm:w-[210px]',
}: {
  className?: string
}) {
  return (
    <div className={`mx-auto mix-blend-multiply ${className}`}>
      <video
        src={MASCOT_VIDEO_URL}
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none h-full w-full object-contain brightness-[1.03] contrast-[1.04]"
      />
    </div>
  )
}

export function BachelorBunny({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <div className={`mix-blend-multiply overflow-hidden rounded-full ${className}`}>
      <video
        src={MASCOT_VIDEO_URL}
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none h-full w-full object-contain brightness-[1.03] contrast-[1.04]"
      />
    </div>
  )
}
