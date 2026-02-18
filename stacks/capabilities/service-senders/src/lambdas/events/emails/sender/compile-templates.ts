import Handlebars from "handlebars";
import { convert } from "html-to-text";
import mjml2html from "mjml";

import { EmailDataObject } from "../../../../models/email-data-object";

export const compileTemplates = async ({
  subjectTemplate,
  bodyTemplate,
  data,
}: {
  subjectTemplate: string;
  bodyTemplate: string;
  data: Record<string, EmailDataObject>;
}) => {
  const compiledSubject = Handlebars.compile(subjectTemplate)(data);

  const mjmlWithData = Handlebars.compile(bodyTemplate)(data);

  const { html } = mjml2html(mjmlWithData, {
    keepComments: false,
    validationLevel: "strict",
  });

  const plainText = convert(html, {
    wordwrap: 80, // Wrap lines at 80 characters
    selectors: [
      // Keep links readable
      {
        selector: "a",
        options: {
          ignoreHref: false,
          hideLinkHrefIfSameAsText: true,
          linkBrackets: ["[", "]"], // Links appear as: Text [url]
        },
      },
      // Format headings with line breaks
      {
        selector: "h1",
        options: {
          uppercase: false,
          leadingLineBreaks: 2,
          trailingLineBreaks: 1,
        },
      },
      {
        selector: "h2",
        options: {
          uppercase: false,
          leadingLineBreaks: 2,
          trailingLineBreaks: 1,
        },
      },
      // Skip images but keep alt text
      { selector: "img", format: "skip" },
      // Preserve list formatting
      { selector: "ul", options: { itemPrefix: "• " } },
    ],
    preserveNewlines: false,
  });

  return {
    subject: compiledSubject,
    html,
    text: plainText,
  };
};
