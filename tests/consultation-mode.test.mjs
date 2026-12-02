import assert from "node:assert/strict";
import test from "node:test";
import { validateEntry } from "../src/lib/content-validation.ts";

function entryWith(title) {
  return {
    id: "0010-mode.md",
    collection: "articles",
    path: "src/content/articles/0010-mode.md",
    data: {
      title: "Judul Uji",
      lang: "id",
      intro: "Judul Uji adalah intro yang menjelaskan topik halaman ini.",
      metaDescription: "Ringkasan SEO unik untuk halaman uji ini.",
      featuredImage: {
        src: "/images/uji.webp",
        alt: "Judul Uji adalah ilustrasi topik ini.",
      },
      blocks: [
        {
          type: "cta",
          title,
          link: { label: "Informasi Sertifikasi", url: "https://example.com" },
        },
      ],
    },
    body: "",
  };
}

test("disabled consultation mode rejects consultation wording", () => {
  const diagnostics = validateEntry(entryWith("Konsultasi gratis"), {
    consultationMode: "disabled",
  });
  assert.ok(diagnostics.some((d) => d.rule === "CONTENT-013"));
});

test("enabled consultation mode accepts consultation wording but rejects zero-consultation claims", () => {
  const enabled = validateEntry(entryWith("Konsultasi gratis"), {
    consultationMode: "enabled",
  });
  assert.equal(enabled.filter((d) => d.rule === "CONTENT-013").length, 0);

  const zeroClaim = validateEntry(entryWith("Tidak ada konsultasi"), {
    consultationMode: "enabled",
  });
  assert.ok(zeroClaim.some((d) => d.rule === "CONTENT-013"));
});
