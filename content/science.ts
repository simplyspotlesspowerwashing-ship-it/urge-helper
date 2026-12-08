import generated from "./course.generated.json";

interface Link {
  label: string;
  href: string;
}

interface ScienceData {
  intro: string;
  introLinks: Link[];
  methods: { method: string; evidence: string; links: Link[]; where: string }[];
  notUsed: string;
  notUsedLinks: Link[];
}

/** SPEC.md "Science foundation" and "Sources", extracted word for word. */
export const SCIENCE = (generated as unknown as { science: ScienceData }).science;
export const SOURCES = (generated as unknown as { sources: { label: string; href?: string }[] }).sources;
