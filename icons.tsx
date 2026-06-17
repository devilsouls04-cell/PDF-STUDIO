import type { SVGProps } from "react";

export const Icons = {
  google: (props: SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" {...props}>
      <title>Google</title>
      <path
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.96-4.86 1.96-3.99 0-7.22-3.22-7.22-7.22s3.23-7.22 7.22-7.22c2.25 0 3.73.88 4.6 1.79l2.5-2.5C18.14 1.96 15.48 1 12.48 1 5.88 1 12.48 12.48s4.88 11.48 11.48 11.48c6.38 0 10.99-4.59 10.99-11.23 0-.75-.08-1.48-.2-2.16h-11.8z"
        fill="currentColor"
      />
    </svg>
  ),
};
