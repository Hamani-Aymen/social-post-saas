import path from "path";

/** @type {import('lint-staged').Configuration} */
export default {
  "backend/{src,test}/**/*.ts": (files) => {
    const quotedFiles = files.map((file) => `"${file}"`).join(" ");

    return [
      `node scripts/lint-staged-backend-eslint.mjs ${quotedFiles}`,
      `prettier --write ${quotedFiles}`,
    ];
  },
};
