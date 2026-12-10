"use client";

/**
 * Renders subtle, realistic SVG spider-web silk threads anchored at the
 * viewport corners without obstructing interactive content.
 */
export default function SpiderWebCorners() {
  return (
    <div className="spider-webs" aria-hidden="true">
      {/* Top-left corner web */}
      <svg
        className="spider-web spider-web-tl"
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Radial anchor spokes */}
        <g stroke="rgba(248, 250, 252, 0.14)" strokeWidth="0.75">
          <line x1="0" y1="0" x2="310" y2="34" />
          <line x1="0" y1="0" x2="275" y2="108" />
          <line x1="0" y1="0" x2="228" y2="178" />
          <line x1="0" y1="0" x2="162" y2="240" />
          <line x1="0" y1="0" x2="90" y2="286" />
          <line x1="0" y1="0" x2="24" y2="312" />
        </g>

        {/* Concentric silk rings with natural catenary sag */}
        <g stroke="rgba(248, 250, 252, 0.11)" strokeWidth="0.65">
          <path d="M46 5 Q38 14 41 16 Q32 23 34 26 Q23 32 24 36 Q13 39 14 44 Q4 45 4 48" />
          <path d="M88 10 Q74 26 76 30 Q60 44 63 49 Q44 59 45 66 Q24 72 25 80 Q8 82 7 89" />
          <path d="M134 15 Q113 39 116 45 Q91 66 95 74 Q66 89 68 98 Q37 109 38 119 Q12 122 10 132" />
          <path d="M184 20 Q155 54 160 63 Q125 91 131 102 Q90 123 93 135 Q50 150 52 164 Q16 168 14 182" />
          <path d="M238 26 Q201 70 207 81 Q162 117 170 132 Q117 159 121 175 Q66 194 68 212 Q21 217 18 235" />
          <path d="M292 32 Q246 86 254 100 Q198 144 208 162 Q144 195 149 215 Q81 238 84 260 Q26 266 22 288" />
        </g>

        {/* Fine trailing drop-threads */}
        <g stroke="rgba(248, 250, 252, 0.09)" strokeWidth="0.55">
          <path d="M160 63 Q158 92 162 118" />
          <path d="M207 81 Q205 112 208 136" />
          <path d="M93 135 Q91 170 94 196" />
        </g>

        {/* Subtle crimson anchor glints */}
        <g fill="rgba(239, 68, 68, 0.45)">
          <circle cx="160" cy="63" r="1.1" />
          <circle cx="131" cy="102" r="1.1" />
          <circle cx="93" cy="135" r="1.1" />
          <circle cx="207" cy="81" r="1" />
        </g>
      </svg>

      {/* Bottom-right corner web */}
      <svg
        className="spider-web spider-web-br"
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g stroke="rgba(248, 250, 252, 0.13)" strokeWidth="0.75">
          <line x1="320" y1="320" x2="12" y2="284" />
          <line x1="320" y1="320" x2="48" y2="208" />
          <line x1="320" y1="320" x2="96" y2="140" />
          <line x1="320" y1="320" x2="162" y2="82" />
          <line x1="320" y1="320" x2="232" y2="36" />
          <line x1="320" y1="320" x2="294" y2="10" />
        </g>

        <g stroke="rgba(248, 250, 252, 0.1)" strokeWidth="0.65">
          <path d="M274 315 Q282 305 279 303 Q288 295 286 292 Q297 286 296 282 Q307 279 306 274 Q316 273 316 270" />
          <path d="M232 310 Q246 292 244 288 Q260 274 257 269 Q276 259 275 252 Q296 246 295 238 Q312 236 313 229" />
          <path d="M186 305 Q207 279 204 273 Q229 252 225 244 Q254 229 252 220 Q283 209 282 199 Q308 196 310 186" />
          <path d="M136 299 Q165 264 160 255 Q195 227 189 216 Q230 195 227 183 Q270 168 268 154 Q304 150 306 136" />
          <path d="M82 293 Q119 248 113 237 Q158 201 150 186 Q203 159 199 143 Q254 124 252 106 Q299 101 302 83" />
          <path d="M28 286 Q74 232 66 218 Q122 174 112 156 Q176 123 171 103 Q239 80 236 58 Q294 52 298 30" />
        </g>

        <g stroke="rgba(59, 130, 246, 0.14)" strokeWidth="0.6">
          <path d="M113 237 Q115 206 111 182" />
          <path d="M189 216 Q191 186 188 164" />
        </g>

        <g fill="rgba(59, 130, 246, 0.45)">
          <circle cx="160" cy="255" r="1.1" />
          <circle cx="189" cy="216" r="1.1" />
          <circle cx="227" cy="183" r="1.1" />
        </g>
      </svg>
    </div>
  );
}
