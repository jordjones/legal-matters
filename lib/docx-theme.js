/**
 * Legal Matters Engine — Single-Source Document Theme (`lib/docx-theme.js`)
 *
 * Defines all 5 style profile families across general business, transactional,
 * analytical, litigation, and exhibit deliverables:
 *   1. default   (Advocacy & Business Correspondence — Book Antiqua + Navy #1B3A5C)
 *   2. agreement (Formal Contracts & Instruments — Black Times New Roman, justified)
 *   3. memo      (Analytical Memos, Form Reviews & Counsel Handoffs)
 *   4. pleading  (Court Pleadings & Motions — 12pt double-spaced black serif + caption)
 *   5. exhibit   (3-Layer Bates Exhibit Indexes & Bundles)
 */

import {
  AlignmentType,
  BorderStyle,
  HeadingLevel,
  LevelFormat,
  ShadingType,
  convertInchesToTwip,
} from "docx";

export const COLORS = {
  brandNavy:      "1B3A5C",
  secondaryNavy:  "2E5A88",
  tertiaryBlue:   "4A7FB5",
  iceBlueBg:      "F2F5F8",
  alertRed:       "8B1A1A",
  bodyText:       "333333",
  secondaryText:  "666666",
  lightBorder:    "D0D0D0",
  white:          "FFFFFF",
};

export const FONTS = {
  body:            "Book Antiqua",
  bodyFallback:    "Georgia",
  heading:         "Calibri",
  headingFallback: "Arial",
  monospace:       "Consolas",
  serif:           "Times New Roman",
  serifFallback:   "Georgia",
};

export const CONTRACT_BLACK = "000000";

export const SIZES = {
  body:           24,    // 12pt
  h1:             28,    // 14pt
  h2:             24,    // 12pt
  h3:             24,    // 12pt
  tableBody:      21,    // 10.5pt
  tableHeader:    21,    // 10.5pt
  footer:         18,    // 9pt
  header:         18,    // 9pt
  exhibitLabel:   22,    // 11pt
  blockQuote:     22,    // 11pt
  footnote:       20,    // 10pt
  smallText:      16,    // 8pt
  agreementTitle: 32,    // 16pt
  agreementLabel: 24,    // 12pt
};

export const SPACING = {
  lineSpacing:      276, // 1.15x
  doubleSpacing:    480, // 2.0x (court pleadings)
  paraAfter:        120, // 6pt
  beforeH1:         360,
  beforeH2:         240,
  beforeH3:         120,
  afterHeading:     120,
  blockQuoteIndent: convertInchesToTwip(0.5),
};

export const MARGINS = {
  correspondence: {
    top:    convertInchesToTwip(1.0),
    bottom: convertInchesToTwip(1.0),
    left:   convertInchesToTwip(1.25),
    right:  convertInchesToTwip(1.0),
  },
  filing: {
    top:    convertInchesToTwip(1.0),
    bottom: convertInchesToTwip(1.0),
    left:   convertInchesToTwip(1.0),
    right:  convertInchesToTwip(1.0),
  },
  exhibit: {
    top:    convertInchesToTwip(1.0),
    bottom: convertInchesToTwip(0.75),
    left:   convertInchesToTwip(1.0),
    right:  convertInchesToTwip(1.0),
  },
  agreement: {
    top:    convertInchesToTwip(1.0),
    bottom: convertInchesToTwip(1.0),
    left:   convertInchesToTwip(1.0),
    right:  convertInchesToTwip(1.0),
  },
  pleading: {
    top:    convertInchesToTwip(1.0),
    bottom: convertInchesToTwip(1.0),
    left:   convertInchesToTwip(1.0),
    right:  convertInchesToTwip(1.0),
  },
};

const noBorder = { style: BorderStyle.NONE, size: 0, color: COLORS.white };

export const TABLE_BORDERS = {
  top:              { style: BorderStyle.SINGLE, size: 12, color: COLORS.brandNavy },
  bottom:           { style: BorderStyle.SINGLE, size: 12, color: COLORS.brandNavy },
  left:             noBorder,
  right:            noBorder,
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: COLORS.lightBorder },
  insideVertical:   noBorder,
};

export const PLAIN_TABLE_BORDERS = {
  top:              { style: BorderStyle.SINGLE, size: 4, color: CONTRACT_BLACK },
  bottom:           { style: BorderStyle.SINGLE, size: 4, color: CONTRACT_BLACK },
  left:             { style: BorderStyle.SINGLE, size: 4, color: CONTRACT_BLACK },
  right:            { style: BorderStyle.SINGLE, size: 4, color: CONTRACT_BLACK },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: CONTRACT_BLACK },
  insideVertical:   { style: BorderStyle.SINGLE, size: 4, color: CONTRACT_BLACK },
};

export const TABLE_CELL_MARGIN = {
  top:    80,
  bottom: 80,
  left:   120,
  right:  120,
};

export const ACCENT_RULE = {
  style: BorderStyle.SINGLE,
  size:  6,
  color: COLORS.brandNavy,
  space: 6,
};

export const EXHIBIT = {
  summaryTable: {
    headerBg:   COLORS.brandNavy,
    headerText: COLORS.white,
    altRowBg:   COLORS.iceBlueBg,
    borders:    TABLE_BORDERS,
  },
  summaryPanel: {
    bgColor:      "F7FAFC",
    borderColor:  COLORS.secondaryNavy,
    borderSize:   8,
    labelColor:   COLORS.brandNavy,
    labelFont:    FONTS.heading,
    labelSize:    SIZES.exhibitLabel,
    bodyFont:     FONTS.body,
    bodySize:     SIZES.body,
    bodyColor:    COLORS.bodyText,
    chartAccent1: COLORS.brandNavy,
    chartAccent2: COLORS.tertiaryBlue,
    chartAccent3: COLORS.alertRed,
    chartNeutral: COLORS.lightBorder,
  },
  rawFrame: {
    bgColor:     "F5F5F0",
    borderColor: "999999",
    borderSize:  6,
    shadowColor: "CCCCCC",
    labelBg:     "E8E8E3",
    labelColor:  COLORS.secondaryText,
    labelFont:   FONTS.heading,
    labelSize:   SIZES.smallText,
    textFont:    FONTS.monospace,
    textSize:    18,
    textColor:   "444444",
    stampText:   "SOURCE DOCUMENT",
    pageLabel:   "Page %d of %d",
  },
  batesFormat: "%MATTER%-EX-%LETTER%-%PAGE%",
  batesFont:   FONTS.heading,
  batesSize:   SIZES.footer,
  batesColor:  COLORS.secondaryText,
};

export const RAW_FRAME_BORDER = {
  top:    { style: BorderStyle.SINGLE, size: EXHIBIT.rawFrame.borderSize, color: EXHIBIT.rawFrame.borderColor },
  bottom: { style: BorderStyle.SINGLE, size: EXHIBIT.rawFrame.borderSize, color: EXHIBIT.rawFrame.borderColor },
  left:   { style: BorderStyle.SINGLE, size: EXHIBIT.rawFrame.borderSize, color: EXHIBIT.rawFrame.borderColor },
  right:  { style: BorderStyle.SINGLE, size: EXHIBIT.rawFrame.borderSize, color: EXHIBIT.rawFrame.borderColor },
};

export const SUMMARY_PANEL_BORDER = {
  top:    { style: BorderStyle.SINGLE, size: 4, color: EXHIBIT.summaryPanel.borderColor },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: EXHIBIT.summaryPanel.borderColor },
  left:   { style: BorderStyle.SINGLE, size: EXHIBIT.summaryPanel.borderSize, color: EXHIBIT.summaryPanel.borderColor },
  right:  { style: BorderStyle.SINGLE, size: 4, color: EXHIBIT.summaryPanel.borderColor },
};

export const STYLE_PROFILES = {
  default: {
    kind:              "default",
    bodyFont:          FONTS.body,
    headingFont:       FONTS.heading,
    bodyColor:         COLORS.bodyText,
    h1Color:           COLORS.brandNavy,
    h2Color:           COLORS.brandNavy,
    h3Color:           COLORS.secondaryNavy,
    h3Italics:         true,
    bodyAlignment:     AlignmentType.LEFT,
    emphasisUnderline: false,
    sectionUnderline:  false,
    titleCentered:     false,
    titleAllCaps:      false,
    titleColor:        COLORS.brandNavy,
    titleSize:         SIZES.h1,
    lineSpacing:       SPACING.lineSpacing,
    paraAfter:         SPACING.paraAfter,
    tableStyle:        "branded",
    runningHeader:     true,
    footerStyle:       "pageOfPages",
  },
  memo: {
    kind:              "memo",
    bodyFont:          FONTS.body,
    headingFont:       FONTS.heading,
    bodyColor:         COLORS.bodyText,
    h1Color:           COLORS.brandNavy,
    h2Color:           COLORS.brandNavy,
    h3Color:           COLORS.secondaryNavy,
    h3Italics:         false,
    bodyAlignment:     AlignmentType.LEFT,
    emphasisUnderline: false,
    sectionUnderline:  false,
    titleCentered:     false,
    titleAllCaps:      false,
    titleColor:        COLORS.brandNavy,
    titleSize:         SIZES.h1,
    lineSpacing:       264, // 1.10x compact analytical spacing
    paraAfter:         100,
    tableStyle:        "branded",
    runningHeader:     true,
    footerStyle:       "pageOfPages",
  },
  agreement: {
    kind:              "agreement",
    bodyFont:          FONTS.serif,
    headingFont:       FONTS.serif,
    bodyColor:         CONTRACT_BLACK,
    h1Color:           CONTRACT_BLACK,
    h2Color:           CONTRACT_BLACK,
    h3Color:           CONTRACT_BLACK,
    h3Italics:         false,
    bodyAlignment:     AlignmentType.JUSTIFIED,
    emphasisUnderline: true,
    sectionUnderline:  true,
    titleCentered:     true,
    titleAllCaps:      true,
    titleColor:        CONTRACT_BLACK,
    titleSize:         SIZES.agreementTitle,
    lineSpacing:       240,
    paraAfter:         200,
    tableStyle:        "plain",
    runningHeader:     false,
    footerStyle:       "pageNumber",
  },
  pleading: {
    kind:              "pleading",
    bodyFont:          FONTS.body,
    headingFont:       FONTS.body,
    bodyColor:         CONTRACT_BLACK,
    h1Color:           CONTRACT_BLACK,
    h2Color:           CONTRACT_BLACK,
    h3Color:           CONTRACT_BLACK,
    h3Italics:         true,
    bodyAlignment:     AlignmentType.LEFT,
    emphasisUnderline: false,
    sectionUnderline:  false,
    titleCentered:     true,
    titleAllCaps:      true,
    titleColor:        CONTRACT_BLACK,
    titleSize:         SIZES.body,
    lineSpacing:       SPACING.doubleSpacing,
    paraAfter:         0,
    tableStyle:        "plain",
    runningHeader:     false,
    footerStyle:       "pageNumberCenter",
  },
};

export const DOC_TYPES = {
  // General Business & Advocacy Correspondence
  "business-letter": {
    margins: MARGINS.correspondence,
    hasLetterhead: true,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },
  "legal-notice": {
    margins: MARGINS.correspondence,
    hasLetterhead: true,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },
  "attorney-demand": {
    margins: MARGINS.correspondence,
    hasLetterhead: true,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },
  "executive-escalation": {
    margins: MARGINS.correspondence,
    hasLetterhead: true,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },
  "agency-response": {
    margins: MARGINS.filing,
    hasLetterhead: true,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },
  "regulatory-complaint": {
    margins: MARGINS.filing,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },
  "filing": {
    margins: MARGINS.filing,
    hasLetterhead: false,
    hasSignatureBlock: false,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },

  // Analytical Memos, Form Reviews & Outside-Counsel Transfer Dossiers
  "legal-memo": {
    margins: MARGINS.filing,
    hasLetterhead: false,
    hasSignatureBlock: false,
    alignment: AlignmentType.LEFT,
    styleProfile: "memo",
  },
  "form-review": {
    margins: MARGINS.filing,
    hasLetterhead: false,
    hasSignatureBlock: false,
    alignment: AlignmentType.LEFT,
    styleProfile: "memo",
  },
  "strategy-brief": {
    margins: MARGINS.filing,
    hasLetterhead: false,
    hasSignatureBlock: false,
    alignment: AlignmentType.LEFT,
    styleProfile: "memo",
  },
  "counsel-handoff": {
    margins: MARGINS.filing,
    hasLetterhead: false,
    hasSignatureBlock: false,
    alignment: AlignmentType.LEFT,
    styleProfile: "memo",
  },

  // Formal Contracts & Binding Instruments
  "agreement": {
    margins: MARGINS.agreement,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.JUSTIFIED,
    styleProfile: "agreement",
  },
  "contract": {
    margins: MARGINS.agreement,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.JUSTIFIED,
    styleProfile: "agreement",
  },
  "release": {
    margins: MARGINS.agreement,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.JUSTIFIED,
    styleProfile: "agreement",
  },
  "resolution": {
    margins: MARGINS.agreement,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.JUSTIFIED,
    styleProfile: "agreement",
  },

  // Court Pleadings & Motions
  "court-pleading": {
    margins: MARGINS.pleading,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "pleading",
  },
  "court-complaint": {
    margins: MARGINS.pleading,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "pleading",
  },
  "motion": {
    margins: MARGINS.pleading,
    hasLetterhead: false,
    hasSignatureBlock: true,
    alignment: AlignmentType.LEFT,
    styleProfile: "pleading",
  },

  // Exhibits
  "exhibit-index": {
    margins: MARGINS.exhibit,
    hasLetterhead: false,
    hasSignatureBlock: false,
    alignment: AlignmentType.LEFT,
    styleProfile: "default",
  },

  // Backward-compatible legacy aliases
  "ceo-letter":       { margins: MARGINS.correspondence, hasLetterhead: true,  hasSignatureBlock: true,  alignment: AlignmentType.LEFT, styleProfile: "default" },
  "occ-complaint":    { margins: MARGINS.filing,         hasLetterhead: false, hasSignatureBlock: false, alignment: AlignmentType.LEFT, styleProfile: "default" },
  "cfpb-complaint":   { margins: MARGINS.filing,         hasLetterhead: false, hasSignatureBlock: false, alignment: AlignmentType.LEFT, styleProfile: "default" },
  "state-ag":         { margins: MARGINS.filing,         hasLetterhead: false, hasSignatureBlock: true,  alignment: AlignmentType.LEFT, styleProfile: "default" },
  "fax-dispute":      { margins: MARGINS.filing,         hasLetterhead: true,  hasSignatureBlock: true,  alignment: AlignmentType.LEFT, styleProfile: "default" },
  "bureau-dispute":   { margins: MARGINS.filing,         hasLetterhead: true,  hasSignatureBlock: true,  alignment: AlignmentType.LEFT, styleProfile: "default" },
  "email-escalation": { margins: MARGINS.filing,         hasLetterhead: false, hasSignatureBlock: false, alignment: AlignmentType.LEFT, styleProfile: "default" },
};

export const PARAGRAPH_STYLES = [
  {
    id: "body",
    name: "Body",
    basedOn: "Normal",
    next: "body",
    run: { font: FONTS.body, size: SIZES.body, color: COLORS.bodyText },
    paragraph: { spacing: { line: SPACING.lineSpacing, after: SPACING.paraAfter }, alignment: AlignmentType.LEFT },
  },
  {
    id: "blockQuote",
    name: "Block Quote",
    basedOn: "body",
    run: { font: FONTS.body, size: SIZES.blockQuote, color: COLORS.bodyText, italics: true },
    paragraph: {
      spacing: { line: 240, after: SPACING.paraAfter },
      indent: { left: SPACING.blockQuoteIndent, right: SPACING.blockQuoteIndent },
      alignment: AlignmentType.LEFT,
    },
  },
  {
    id: "exhibitLabel",
    name: "Exhibit Label",
    run: { font: FONTS.heading, size: SIZES.exhibitLabel, bold: true, allCaps: true, color: COLORS.brandNavy },
    paragraph: { spacing: { before: 360, after: 60 }, alignment: AlignmentType.CENTER },
  },
  {
    id: "exhibitTitle",
    name: "Exhibit Title",
    run: { font: FONTS.heading, size: SIZES.exhibitLabel, italics: true, color: COLORS.bodyText },
    paragraph: { spacing: { after: 240 }, alignment: AlignmentType.CENTER },
  },
  {
    id: "footerStyle",
    name: "Footer Style",
    run: { font: FONTS.heading, size: SIZES.footer, color: COLORS.secondaryText },
    paragraph: { alignment: AlignmentType.CENTER },
  },
  {
    id: "headerStyle",
    name: "Header Style",
    run: { font: FONTS.heading, size: SIZES.header, color: COLORS.brandNavy },
    paragraph: { alignment: AlignmentType.RIGHT },
  },
];

export const HEADING_STYLES = {
  [HeadingLevel.HEADING_1]: {
    run: { font: FONTS.heading, size: SIZES.h1, bold: true, color: COLORS.brandNavy },
    paragraph: { spacing: { before: SPACING.beforeH1, after: SPACING.afterHeading }, alignment: AlignmentType.LEFT },
  },
  [HeadingLevel.HEADING_2]: {
    run: { font: FONTS.heading, size: SIZES.h2, bold: true, color: COLORS.brandNavy },
    paragraph: { spacing: { before: SPACING.beforeH2, after: SPACING.afterHeading }, alignment: AlignmentType.LEFT },
  },
  [HeadingLevel.HEADING_3]: {
    run: { font: FONTS.heading, size: SIZES.h3, bold: true, italics: true, color: COLORS.secondaryNavy },
    paragraph: { spacing: { before: SPACING.beforeH3, after: SPACING.afterHeading }, alignment: AlignmentType.LEFT },
  },
};

export const NUMBERING_CONFIG = {
  config: [
    {
      reference: "legal-numbering",
      levels: [
        {
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          alignment: AlignmentType.LEFT,
          style: {
            run: { font: FONTS.body, size: SIZES.body, color: COLORS.bodyText },
            paragraph: { indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.25) } },
          },
        },
        {
          level: 1,
          format: LevelFormat.LOWER_LETTER,
          text: "%2.",
          alignment: AlignmentType.LEFT,
          style: {
            run: { font: FONTS.body, size: SIZES.body, color: COLORS.bodyText },
            paragraph: { indent: { left: convertInchesToTwip(1.0), hanging: convertInchesToTwip(0.25) } },
          },
        },
      ],
    },
    {
      reference: "bullet-list",
      levels: [
        {
          level: 0,
          format: LevelFormat.BULLET,
          text: "\u2022",
          alignment: AlignmentType.LEFT,
          style: {
            run: { font: FONTS.body, size: SIZES.body, color: COLORS.bodyText },
            paragraph: { indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.25) } },
          },
        },
      ],
    },
  ],
};

function remapStyleFonts(styles, profile) {
  return styles.map((s) => {
    const clone = JSON.parse(JSON.stringify(s));
    if (clone.run && clone.run.font) {
      if (clone.run.font === FONTS.body || clone.run.font === FONTS.heading) {
        clone.run.font = profile.bodyFont;
      }
    }
    return clone;
  });
}

function customHeadingStyle(profile, size, isTitle) {
  return {
    run: {
      font: profile.headingFont,
      size,
      bold: true,
      italics: false,
      color: profile.titleColor,
    },
    paragraph: {
      spacing: { before: isTitle ? 120 : 240, after: isTitle ? 240 : 120 },
      alignment: isTitle ? AlignmentType.CENTER : AlignmentType.LEFT,
    },
  };
}

export function buildDocumentStyles(profile = STYLE_PROFILES.default) {
  if (profile.kind === "agreement" || profile.kind === "pleading") {
    return {
      default: {
        document: {
          run: { font: profile.bodyFont, size: SIZES.body, color: profile.bodyColor },
          paragraph: { spacing: { line: profile.lineSpacing, after: profile.paraAfter }, alignment: profile.bodyAlignment },
        },
        heading1: customHeadingStyle(profile, profile.titleSize, true),
        heading2: customHeadingStyle(profile, profile.titleSize, true),
        heading3: customHeadingStyle(profile, SIZES.body, false),
      },
      paragraphStyles: remapStyleFonts(PARAGRAPH_STYLES, profile),
    };
  }

  return {
    default: {
      document: {
        run: { font: profile.bodyFont, size: SIZES.body, color: profile.bodyColor },
        paragraph: { spacing: { line: profile.lineSpacing, after: profile.paraAfter }, alignment: profile.bodyAlignment },
      },
      heading1: HEADING_STYLES[HeadingLevel.HEADING_1],
      heading2: HEADING_STYLES[HeadingLevel.HEADING_2],
      heading3: HEADING_STYLES[HeadingLevel.HEADING_3],
    },
    paragraphStyles: PARAGRAPH_STYLES,
  };
}

export function headerRowShading() {
  return {
    type: ShadingType.SOLID,
    fill: COLORS.brandNavy,
    color: COLORS.brandNavy,
  };
}

export function alternateRowShading(rowIndex) {
  if (rowIndex % 2 === 0) {
    return { type: ShadingType.SOLID, fill: COLORS.iceBlueBg, color: COLORS.iceBlueBg };
  }
  return { type: ShadingType.SOLID, fill: COLORS.white, color: COLORS.white };
}
