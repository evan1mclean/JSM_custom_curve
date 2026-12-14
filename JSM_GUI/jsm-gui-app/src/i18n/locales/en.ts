/**
 * English is the source language: message keys are the English UI strings, so
 * an empty dictionary simply echoes every key back unchanged. Keeping this file
 * (instead of special-casing the locale) means new languages only need their
 * own dictionary, and partially translated ones still render sane English.
 */
const en: Record<string, string> = {}

export default en
