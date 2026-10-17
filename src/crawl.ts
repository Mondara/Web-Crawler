import { JSDOM } from 'jsdom';
import { ExtractedPageData } from './types';

export function normalizeURL(url: string): string {
    if (!url) return "";

    const urlObj = new URL(url);

    let pathname = urlObj.pathname;
    if (urlObj.pathname.endsWith('/') && urlObj.pathname.length > 1) {
        pathname = urlObj.pathname.slice(0, -1);
    }

    urlObj.searchParams.sort();
    const search = urlObj.searchParams.toString();
    const queryString = search ? `?${search}` : "";

    return `${urlObj.hostname}${pathname}${queryString}`;

}

export function getHeadingFromHTML(html: string) {
    const { document } = (new JSDOM(html)).window;

    const heading = document.querySelector('h1') || document.querySelector('h2');
    return heading ? heading.textContent || "" : "";
};

export function getFirstParagraphFromHTML(html: string) {
    const { document } = (new JSDOM(html)).window;
    const paragraph = document.querySelector('main > p') || document.querySelector('p');
    return paragraph ? paragraph.textContent || "" : "";
};

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    const urls: string[] = [];

    try {
        const { document } = (new JSDOM(html)).window;
        const links = document.querySelectorAll('a');

        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href) {
                try {
                    const url = new URL(href, baseURL);
                    urls.push(url.href);
                } catch (err) {
                    console.error(`Invalid URL: ${href} - ${err}`);
                }
            }
        });
    } catch (err) {
        console.error(`Error parsing HTML: ${err}`);
    }

    return urls;
}

export function getImagesFromHTML(html: string, baseURL: string) {
    const imageUrls: string[] = [];

    try {
        const { document } = (new JSDOM(html)).window;
        const images = document.querySelectorAll('img');

        images.forEach(image => {
            const src = image.getAttribute('src');
            if (src) {
                try {
                    const url = new URL(src, baseURL);
                    imageUrls.push(url.href);
                } catch (err) {
                    console.error(`Invalid Image URL: ${src} - ${err}`);

                }
            }
        });
    } catch (err) {
        console.error(`Error parsing HTML for images: ${err}`);
    }

    return imageUrls;
}

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    
    const heading = getHeadingFromHTML(html);
    const firstParagraph = getFirstParagraphFromHTML(html);
    const links = getURLsFromHTML(html, pageURL);
    const images = getImagesFromHTML(html, pageURL);

    return {
        url: pageURL,
        heading,
        first_paragraph: firstParagraph,
        outgoing_links: links,
        image_urls: images
    };
}


