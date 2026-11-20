// Approved Paper geometry: black structure on a light ground; orange marks what changes (liquid, the Adapt response, the Learn record). The moving record is only added to the enhanced Learn frame.
const panorama = '0 0 1312 430';
export function BioreactorDrawing({ className, viewBox = panorama, label, experience = false }: { className?: string; viewBox?: string; label: string; experience?: boolean }) {
  const body = <>

        <g transform="translate(0 0)">
          <path d="M86 176V277C86 311 264 311 264 277V176Z" fill="#EE783C" />
          <ellipse cx="175" cy="176" rx="89" ry="20" fill="#EE783C" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="105" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M86 105V277C86 311 264 311 264 277V105" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <ellipse cx="175" cy="277" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M113 87V293M145 80V300M205 80V300M237 87V293" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="131" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="157" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="183" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="209" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="235" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="261" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <rect x="159" y="39" width="32" height="22" fill="#0A0A0A" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M175 61V282" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M152 199L175 192L198 199L175 205Z M152 251L175 244L198 251L175 257Z" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M118 302V328M232 302V328" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <ellipse cx="175" cy="164" rx="76" ry="19" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <path d="M116 94V64H46" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M69 64L79 57V71Z M89 64L79 57V71Z" fill="#EE783C" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M68 52H90" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M103 278H58V317H32" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M100 278H237" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M234 100L220 147" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M232 105L296 105V202H326" fill="none" stroke="#0A0A0A" strokeWidth="2.25" strokeDasharray="4 5" />
          <rect x="287" y="202" width="100" height="93" rx="1" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M297 215V274H376" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M299 230H375" fill="none" stroke="#0A0A0A" strokeWidth="1.35" strokeDasharray="4 4" />
          <path data-trace data-draw="0" d="M299 229L312 232L324 239L337 241L350 251L362 260L375 264" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M300 285H310M320 285H330M340 285H350" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
        </g>
        <circle cx="137" cy="219" r="2" fill="#FFFFFF" />
        <circle cx="211" cy="242" r="2.5" fill="#FFFFFF" />
        <circle cx="153" cy="267" r="2" fill="#FFFFFF" />
        <circle cx="191" cy="196" r="2" fill="#FFFFFF" />
        <g transform="translate(450 0)">
          <path d="M86 176V277C86 311 264 311 264 277V176Z" fill="#EE783C" />
          <ellipse cx="175" cy="176" rx="89" ry="20" fill="#EE783C" stroke="#0A0A0A" strokeWidth="1.35" />
          <path data-draw="1" d="M116 94V64H46" fill="none" stroke="#EE783C" strokeWidth="7" />
          <path data-draw="1" d="M103 278H58V317H32" fill="none" stroke="#EE783C" strokeWidth="7" />
          <ellipse cx="175" cy="105" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M86 105V277C86 311 264 311 264 277V105" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <ellipse cx="175" cy="277" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M113 87V293M145 80V300M205 80V300M237 87V293" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="131" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="157" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="183" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="209" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="235" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="261" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <rect x="159" y="39" width="32" height="22" fill="#0A0A0A" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M175 61V282" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M152 199L175 192L198 199L175 205Z M152 251L175 244L198 251L175 257Z" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M118 302V328M232 302V328" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <ellipse cx="175" cy="164" rx="76" ry="19" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <path d="M116 94V64H46" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M69 64L79 57V71Z M89 64L79 57V71Z" fill="#EE783C" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M79 53V75" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M103 278H58V317H32" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M100 278H237" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M234 100L220 147" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M232 105L296 105V202H326" fill="none" stroke="#0A0A0A" strokeWidth="2.25" strokeDasharray="4 5" />
          <rect x="287" y="202" width="100" height="93" rx="1" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M297 215V274H376" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M299 230H375" fill="none" stroke="#0A0A0A" strokeWidth="1.35" strokeDasharray="4 4" />
          <path data-trace data-draw="1" d="M299 264L311 260L324 252L337 241L350 233L363 229L375 230" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M300 285H310M320 285H330M340 285H350" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
        </g>
        <circle data-aeration cx="572" cy="184" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="601" cy="203" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="630" cy="222" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="659" cy="241" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="578" cy="260" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="607" cy="185" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="636" cy="204" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="665" cy="223" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="584" cy="242" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="613" cy="261" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="642" cy="186" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="671" cy="205" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="590" cy="224" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="619" cy="243" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="648" cy="262" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="677" cy="187" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="596" cy="206" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="625" cy="225" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="654" cy="244" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="573" cy="263" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="602" cy="188" r="1.7" fill="#FFFFFF" />
        <circle data-aeration cx="631" cy="207" r="2.6" fill="#FFFFFF" />
        <circle data-aeration cx="660" cy="226" r="1.7" fill="#FFFFFF" />
        <g transform="translate(900 0)">
          <path d="M86 176V277C86 311 264 311 264 277V176Z" fill="#EE783C" />
          <ellipse cx="175" cy="176" rx="89" ry="20" fill="#EE783C" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="105" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M86 105V277C86 311 264 311 264 277V105" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <ellipse cx="175" cy="277" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M113 87V293M145 80V300M205 80V300M237 87V293" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="131" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="157" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="183" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="209" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="235" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <ellipse cx="175" cy="261" rx="89" ry="26" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <rect x="159" y="39" width="32" height="22" fill="#0A0A0A" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M175 61V282" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M152 199L175 192L198 199L175 205Z M152 251L175 244L198 251L175 257Z" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M118 302V328M232 302V328" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <ellipse cx="175" cy="164" rx="76" ry="19" fill="none" stroke="#0A0A0A" strokeWidth="1.35" />
          <path d="M116 94V64H46" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M69 64L79 57V71Z M89 64L79 57V71Z" fill="#EE783C" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M68 52H90" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M103 278H58V317H32" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M100 278H237" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M234 100L220 147" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M232 105L296 105V202H326" fill="none" stroke="#0A0A0A" strokeWidth="2.25" strokeDasharray="4 5" />
          <rect x="287" y="202" width="100" height="93" rx="1" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M297 215V274H376" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M299 230H375" fill="none" stroke="#0A0A0A" strokeWidth="1.35" strokeDasharray="4 4" />
          <path data-trace data-draw="2" d="M299 231L311 228L324 232L337 229L350 231L363 228L375 230" fill="none" stroke="#0A0A0A" strokeWidth="2.8" />
          <path d="M300 285H310M320 285H330M340 285H350" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
        </g>
        <circle cx="1022" cy="184" r="2.6" fill="#FFFFFF" />
        <circle cx="1051" cy="203" r="1.7" fill="#FFFFFF" />
        <circle cx="1080" cy="222" r="1.7" fill="#FFFFFF" />
        <circle cx="1109" cy="241" r="2.6" fill="#FFFFFF" />
        <circle cx="1028" cy="260" r="1.7" fill="#FFFFFF" />
        <circle cx="1057" cy="185" r="1.7" fill="#FFFFFF" />
        <circle cx="1086" cy="204" r="2.6" fill="#FFFFFF" />
        <circle cx="1115" cy="223" r="1.7" fill="#FFFFFF" />
        <circle cx="1034" cy="242" r="1.7" fill="#FFFFFF" />
        <circle cx="1063" cy="261" r="2.6" fill="#FFFFFF" />
        <circle cx="1092" cy="186" r="1.7" fill="#FFFFFF" />
        <circle cx="1121" cy="205" r="1.7" fill="#FFFFFF" />
        <circle cx="1040" cy="224" r="2.6" fill="#FFFFFF" />
        <path d="M398 197H424M418 191L424 197L418 203" fill="none" stroke="#0A0A0A" strokeWidth="2.25" />
        <path data-flow="2" d="M837 203V52H860M854 46L860 52L854 58" fill="none" stroke="#0A0A0A" strokeWidth="1.35" strokeDasharray="4 5" />
        <path d="M865 28H900L911 39V77H865Z M900 28V39H911 M873 48H902 M873 57H897 M873 66H902" fill={experience ? 'none' : '#EE783C'} stroke="#0A0A0A" strokeWidth="2.25" />
        <path data-flow="2" d="M917 52H1236V195M1231 189L1236 195L1241 189" fill="none" stroke="#0A0A0A" strokeWidth="1.35" strokeDasharray="4 5" />
      
        {experience && <g data-experience transform="translate(917 52)">
          <g transform="scale(2.2)"><path d="M-7-10H3L7-6V10H-7Z" fill="#EE783C" stroke="#0A0A0A" strokeWidth="2.25" />
          <path d="M-3-2H3M-3 3H3" fill="none" stroke="#0A0A0A" strokeWidth="1.5" /></g>
        </g>}
  </>;
  if (viewBox === panorama) return <svg className={className} viewBox={viewBox} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">{body}</svg>;
  // A cropped scene is wider than its slice inside the frame; clip so neighbouring vessels never show at the edges.
  const [x, y, width, height] = viewBox.split(' ').map(Number);
  const id = `scene-clip-${className ? 'm' : 'f'}-${x}`;
  return <svg className={className} viewBox={viewBox} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id={id}><rect x={x} y={y} width={width} height={height} /></clipPath></defs>
    <g data-clip clipPath={`url(#${id})`}>{body}</g>
  </svg>;
}
