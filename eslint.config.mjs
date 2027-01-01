import vitals from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';

export default [...vitals, ...ts, {
  rules: {
    // Public pages use plain links on purpose: the van glides between pages with the browser's own cross-page transitions,
    // which only run on real navigations. Pages are prefetched by the speculation rules in Shell.
    '@next/next/no-html-link-for-pages': 'off'
  }
}];
