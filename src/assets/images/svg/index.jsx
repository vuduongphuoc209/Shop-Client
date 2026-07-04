export function Logo() {
  return (
    <svg
      style={{
        width: "36px",
        height: "36px",
        backgroundColor: "var(--color-white)",
        textAlign: "center",
        display: "block",
        borderRadius: "50%",
      }}
      height="44"
      viewBox="0 0 14 44"
      width="14"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="m13.0729 17.6825a3.61 3.61 0 0 0 -1.7248 3.0365 3.5132 3.5132 0 0 0 2.1379 3.2223 8.394 8.394 0 0 1 -1.0948 2.2618c-.6816.9812-1.3943 1.9623-2.4787 1.9623s-1.3633-.63-2.613-.63c-1.2187 0-1.6525.6507-2.644.6507s-1.6834-.9089-2.4787-2.0243a9.7842 9.7842 0 0 1 -1.6628-5.2776c0-3.0984 2.014-4.7405 3.9969-4.7405 1.0535 0 1.9314.6919 2.5924.6919.63 0 1.6112-.7333 2.8092-.7333a3.7579 3.7579 0 0 1 3.1604 1.5802zm-3.7284-2.8918a3.5615 3.5615 0 0 0 .8469-2.22 1.5353 1.5353 0 0 0 -.031-.32 3.5686 3.5686 0 0 0 -2.3445 1.2084 3.4629 3.4629 0 0 0 -.8779 2.1585 1.419 1.419 0 0 0 .031.2892 1.19 1.19 0 0 0 .2169.0207 3.0935 3.0935 0 0 0 2.1586-1.1368z"></path>
    </svg>
  );
}

export function Logo1() {
  return (
    <svg
      style={{
        backgroundColor: "transparent",
        textAlign: "center",
        display: "block",
      }}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 500 500"
      width="100%"
      height="100%"
    >
      <rect width="100%" height="100%" fill="transparent" />

      <g transform="translate(0, 10)">
        <g
          fill="none"
          stroke="#9A744C"
          stroke-width="4.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M 160,135 L 192,215 C 195,222 201,225 208,225 L 295,222" />

          <path d="M 202,162 L 315,162 C 319,162 321,165 320,169 L 302,212 C 301,215 298,217 294,217 L 210,217 C 205,217 202,213 201,208 L 195,175" />

          <path d="M 203,225 C 203,238 215,238 225,238 L 290,238" />

          <circle cx="225" cy="252" r="11" stroke-width="4.5" />
          <circle cx="280" cy="252" r="11" stroke-width="4.5" />
        </g>

        <g
          font-family="Georgia, 'Times New Roman', serif"
          text-anchor="middle"
          fill="#000000"
        >
          <text
            x="250"
            y="345"
            font-size="40"
            font-weight="normal"
            letter-spacing="1.5"
          >
            PVI STORE
          </text>
          <text
            x="250"
            y="382"
            font-size="19"
            font-weight="normal"
            letter-spacing="0.8"
            fill="#222222"
          >
            Tech Store
          </text>
        </g>
      </g>
    </svg>
  );
}

export function Logo2() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      // viewBox đã được chỉnh lại để ôm vừa khít giỏ hàng, giúp icon to rõ nét
      viewBox="145 125 185 145"
      style={{ display: "block" }}
    >
      {/* Nhóm vẽ giỏ hàng */}
      <g
        fill="none"
        stroke="#9A744C" // Màu đồng vàng sang trọng
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Tay cầm và trục chính */}
        <path d="M 160,135 L 192,215 C 195,222 201,225 208,225 L 295,222" />

        {/* Thân giỏ hàng */}
        <path d="M 202,162 L 315,162 C 319,162 321,165 320,169 L 302,212 C 301,215 298,217 294,217 L 210,217 C 205,217 202,213 201,208 L 195,175" />

        {/* Đường cong nối chân */}
        <path d="M 203,225 C 203,238 215,238 225,238 L 290,238" />

        {/* Hai bánh xe */}
        <circle cx="225" cy="252" r="11" />
        <circle cx="280" cy="252" r="11" />
      </g>
    </svg>
  );
}

export function IconGoogle() {
  return (
    <svg
      style={{
        width: "24px",
        height: "24px",
        backgroundColor: "var(--color-white)",
      }}
      width="800px"
      height="800px"
      viewBox="-3 0 262 262"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid"
    >
      <path
        d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
        fill="#4285F4"
      />
      <path
        d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
        fill="#34A853"
      />
      <path
        d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782"
        fill="#FBBC05"
      />
      <path
        d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
        fill="#EB4335"
      />
    </svg>
  );
}
