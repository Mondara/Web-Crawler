import { expect, test } from 'vitest';
import { extractPageData, getFirstParagraphFromHTML, getHeadingFromHTML, getImagesFromHTML, getURLsFromHTML, normalizeURL } from './crawl';

test("normalizeURL protocol", () => {
    const input = "https://crawler-test.com/path";
    const actual = normalizeURL(input);
    const expected = "crawler-test.com/path";
    expect(actual).toEqual(expected);
});

test("normalizeURL slash", () => {
    const input = "https://crawler-test.com/path/";
    const actual = normalizeURL(input);
    const expected = "crawler-test.com/path";
    expect(actual).toEqual(expected);
});

test("normalizeURL capitals", () => {
    const input = "https://CRAWLER-TEST.com/path";
    const actual = normalizeURL(input);
    const expected = "crawler-test.com/path";
    expect(actual).toEqual(expected);
});

test("normalizeURL http", () => {
    const input = "http://CRAWLER-TEST.com/path";
    const actual = normalizeURL(input);
    const expected = "crawler-test.com/path";
    expect(actual).toEqual(expected);
});


test("getHeadingFromHTML basic", () => {
    const inputBody = `<html><body><h1>Test Title</h1></body></html>`;
    const actual = getHeadingFromHTML(inputBody);
    const expected = "Test Title";
    expect(actual).toEqual(expected);
});

test("getHeadingFromHTML basic", () => {
    const inputBody = `<html><body><h1>Test Title</h1><div><h2>Test Content</h2></div></body></html>`;
    const actual = getHeadingFromHTML(inputBody);
    const expected = "Test Title";
    expect(actual).toEqual(expected);
});

test("getHeadingFromHTML h2 fallback", () => {
    const inputBody = `<html><body><h2>Test Title</h2></body></html>`;
    const actual = getHeadingFromHTML(inputBody);
    const expected = "Test Title";
    expect(actual).toEqual(expected);
});

test("getHeadingFromHTML no heading", () => {
    const inputBody = `<html><body><p>Test Content</p></body></html>`;
    const actual = getHeadingFromHTML(inputBody);
    const expected = "";
    expect(actual).toEqual(expected);
});



test("getFirstParagraphFromHTML Paragraph", () => {
    const inputBody = `
    <html><body>
      <p>Main paragraph.</p>
      <p>Second Main paragraph.</p>
    </body></html>
  `;
    const actual = getFirstParagraphFromHTML(inputBody);
    const expected = "Main paragraph.";
    expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML no paragraph", () => {
    const inputBody = `<html><body><h1>Test Title</h1></body></html>`;
    const actual = getFirstParagraphFromHTML(inputBody);
    const expected = "";
    expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML main priority", () => {
    const inputBody = `
    <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
      </main>
    </body></html>
  `;
    const actual = getFirstParagraphFromHTML(inputBody);
    const expected = "Main paragraph.";
    expect(actual).toEqual(expected);
});


test("getFirstParagraphFromHTML multiple in main", () => {
    const inputBody = `
     <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
        <p>Second Main paragraph.</p>
      </main>
    </body></html>
  `;
    const actual = getFirstParagraphFromHTML(inputBody);
    const expected = "Main paragraph.";
    expect(actual).toEqual(expected);
});

test("getURLsFromHTML absolute", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

    const actual = getURLsFromHTML(inputBody, inputURL);
    const expected = ["https://crawler-test.com/path/one"];

    expect(actual).toEqual(expected);
});

test("getURLsFromHTML empty link", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><a href=""><span>Boot.dev</span></a></body></html>`;

    const actual = getURLsFromHTML(inputBody, inputURL);
    const expected: string[] = [];

    expect(actual).toEqual(expected);
});

test("getURLsFromHTML relative link", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><a href="https://www.google.com/"><span>Boot.dev</span></a></body></html>`;

    const actual = getURLsFromHTML(inputBody, inputURL);
    const expected = ["https://www.google.com/"];

    expect(actual).toEqual(expected);
});

test("getImagesFromHTML absolute", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;

    const actual = getImagesFromHTML(inputBody, inputURL);
    const expected = ["https://crawler-test.com/logo.png"];

    expect(actual).toEqual(expected);
});

test("getImagesFromHTML multiple", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `
    <html>
        <body>
            <img src="/logo.png" alt="Logo">
            <img src="/favicon.ico" alt="Favicon">
        </body>
    </html>`;

    const actual = getImagesFromHTML(inputBody, inputURL);
    const expected = ["https://crawler-test.com/logo.png", "https://crawler-test.com/favicon.ico"];

    expect(actual).toEqual(expected);
});

test("getImagesFromHTML no src", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><img src="" alt="Logo"></body></html>`;

    const actual = getImagesFromHTML(inputBody, inputURL);
    const expected: string[] = [];

    expect(actual).toEqual(expected);
});

test("getImagesFromHTML relative", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><img src="https://www.example.com/logo.png" alt="Logo"></body></html>`;

    const actual = getImagesFromHTML(inputBody, inputURL);
    const expected = ["https://www.example.com/logo.png"];

    expect(actual).toEqual(expected);
});

test("getImagesFromHTML multiple", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `
    <html>
        <body>
            <img src="/logo.png" alt="Logo">
            <img src="https://www.example.com/favicon.ico" alt="Favicon">
        </body>
    </html>`;

    const actual = getImagesFromHTML(inputBody, inputURL);
    const expected = ["https://crawler-test.com/logo.png", "https://www.example.com/favicon.ico"];

    expect(actual).toEqual(expected);
});

test("extractPageData basic", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
        url: "https://crawler-test.com",
        heading: "Test Title",
        first_paragraph: "This is the first paragraph.",
        outgoing_links: ["https://crawler-test.com/link1"],
        image_urls: ["https://crawler-test.com/image1.jpg"],
    };

    expect(actual).toEqual(expected);
});

test("extractPageData multiple with heading and paragraph priority", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `
    <html><body>
     <h1>Test Title</h1>
     <p>This is the first paragraph.</p>
      <main>
        <h2>Test Content</h2>
        <p>This is the paragraph inside main.</p>
        <a href="/link1">Link 1</a>
        <a href="https://www.example.com/link2">Link 2</a>
        <img src="/image1.jpg" alt="Image 1">
        <img src="https://www.example.com/favicon.ico" alt="Image 1">
      </main>
    </body></html>
  `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
        url: "https://crawler-test.com",
        heading: "Test Title",
        first_paragraph: "This is the paragraph inside main.",
        outgoing_links: ["https://crawler-test.com/link1", "https://www.example.com/link2"],
        image_urls: ["https://crawler-test.com/image1.jpg", "https://www.example.com/favicon.ico"],
    };

    expect(actual).toEqual(expected);
});

test("extract_page_data missing elements", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><div>No h1, p, links, or images</div></body></html>`;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://crawler-test.com",
    heading: "",
    first_paragraph: "",
    outgoing_links: [],
    image_urls: [],
  };

  expect(actual).toEqual(expected);
});