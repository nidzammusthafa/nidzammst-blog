"use client";

import * as React from "react";
import { NotionRenderer } from "react-notion-x";
import { ExtendedRecordMap } from "notion-types";
import dynamic from "next/dynamic";

const Code = dynamic(() =>
  import("react-notion-x/build/third-party/code").then(async (m) => {
    // add / remove any prism syntaxes here
    await Promise.allSettled([
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-markup-templating.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-markup.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-bash.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-c.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-cpp.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-csharp.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-docker.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-java.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-js-templates.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-coffeescript.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-diff.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-git.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-go.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-graphql.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-handlebars.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-less.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-makefile.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-markdown.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-objectivec.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-ocaml.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-python.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-reason.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-rust.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-sass.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-scss.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-solidity.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-sql.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-stylus.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-swift.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-wasm.js"),
      // @ts-expect-error Ignore prisma types
      import("prismjs/components/prism-yaml.js"),
    ]);
    return m.Code;
  })
);

const Collection = dynamic(() =>
  import("react-notion-x/build/third-party/collection").then(
    (m) => m.Collection
  )
);
const Equation = dynamic(() =>
  import("react-notion-x/build/third-party/equation").then((m) => m.Equation)
);
const Pdf = dynamic(
  () => import("react-notion-x/build/third-party/pdf").then((m) => m.Pdf),
  {
    ssr: false,
  }
);
const Modal = dynamic(
  () =>
    import("react-notion-x/build/third-party/modal").then((m) => {
      m.Modal.setAppElement(".notion-viewport");
      return m.Modal;
    }),
  {
    ssr: false,
  }
);

// function Tweet({ id }: { id: string }) {
//   const { recordMap } = useNotionContext();
//   const tweet = (recordMap as types.ExtendedTweetRecordMap)?.tweets?.[id];

//   return (
//     <React.Suspense fallback={<TweetSkeleton />}>
//       {tweet ? <EmbeddedTweet tweet={tweet} /> : <TweetNotFound />}
//     </React.Suspense>
//   );
// }

interface NotionPageProps {
  recordMap: ExtendedRecordMap;
}

export const NotionPage: React.FC<NotionPageProps> = ({ recordMap }) => {
  const [isDarkMode, setIsDarkMode] = React.useState(false);

  React.useEffect(() => {
    // Memeriksa preferensi sistem atau localStorage saat komponen dimuat
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const initialMode = savedTheme === "dark" || (!savedTheme && prefersDark);
    setIsDarkMode(initialMode);

    if (initialMode) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  React.useEffect(() => {
    // Menyimpan preferensi ke localStorage dan mengelola class `dark`
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  if (!recordMap) {
    return <div>Halaman tidak ditemukan.</div>;
  }

  return (
    <div className="relative mx-auto max-w-4xl p-4 sm:p-6 md:p-8">
      <div
        className={`p-4 rounded-lg transition-colors duration-200 ease-in-out`}
      >
        <NotionRenderer
          recordMap={recordMap}
          fullPage={true}
          darkMode={isDarkMode}
          disableHeader={true}
          components={{
            // Image: (props) => <Image {...props} alt={props.alt || ""} />,
            Code,
            Collection,
            Equation,
            Modal,
            Pdf,
            // Tweet,
            // Video,
          }}
          mapPageUrl={(pageId) => `blog/${pageId}`}
        />
      </div>
    </div>
  );
};
