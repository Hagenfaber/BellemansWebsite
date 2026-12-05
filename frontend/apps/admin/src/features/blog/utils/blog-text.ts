import { localized } from '@/lib/i18n';

const nl = {
    heading: 'Blog',
    intro: 'De artikels van de blog, de nieuwste eerst. Je bewerkt een artikel zoals een pagina; het verschijnt op de blogpagina zodra het gepubliceerd is.',
    create: 'Nieuw artikel',
    loadFailed: 'De artikels konden niet geladen worden.',
    empty: 'Er zijn nog geen artikels. Maak er een met "Nieuw artikel".',
    emptyFiltered: 'Deze blogpagina heeft nog geen artikels.',
    noBlogPages:
        'Maak eerst een pagina waarop de artikels verschijnen, bv. "Blog". Daarna kun je er artikels onder maken.',
    filter: {
        label: 'Blogpagina',
        all: "Alle blogpagina's",
    },
    table: {
        caption: 'Artikels',
        title: 'Titel',
        blog: 'Blogpagina',
        date: 'Datum',
        status: 'Status',
        languages: 'Adressen',
        actions: 'Acties',
        noDate: 'Geen datum',
    },
    form: {
        title: 'Nieuw artikel',
        description:
            'Het artikel begint als concept in de standaardtaal. Je schrijft het daarna in de editor, net als een pagina.',
        titleLabel: 'Titel',
        titleHint: 'Wordt de titel in de lijst van artikels en de SEO-titel; je kunt die later aanpassen.',
        blogLabel: 'Blogpagina',
        blogHint: 'De pagina waarop het artikel verschijnt; het adres begint met het adres van die pagina.',
        blogPlaceholder: 'Kies een blogpagina',
        blogRequired: 'Kies de blogpagina van het artikel.',
        blogInvalid:
            'Deze pagina kan geen artikels bevatten: kies een gewone pagina, niet de homepagina of een artikel.',
        dateLabel: 'Datum',
        dateHint: 'Getoond bij het artikel. De nieuwste artikels staan eerst.',
        dateRequired: 'Geef het artikel een datum.',
        submit: 'Artikel maken',
        submitting: 'Bezig…',
    },
};

const en: typeof nl = {
    heading: 'Blog',
    intro: 'The articles of the blog, newest first. You edit an article like a page; it appears on the blog page once it is published.',
    create: 'New article',
    loadFailed: 'The articles could not be loaded.',
    empty: 'There are no articles yet. Create one with "New article".',
    emptyFiltered: 'This blog page has no articles yet.',
    noBlogPages:
        'First create a page on which the articles appear, e.g. "Blog". Then you can create articles under it.',
    filter: {
        label: 'Blog page',
        all: 'All blog pages',
    },
    table: {
        caption: 'Articles',
        title: 'Title',
        blog: 'Blog page',
        date: 'Date',
        status: 'Status',
        languages: 'Addresses',
        actions: 'Actions',
        noDate: 'No date',
    },
    form: {
        title: 'New article',
        description:
            'The article starts as a draft in the default language. You then write it in the editor, just like a page.',
        titleLabel: 'Title',
        titleHint: 'Becomes the title in the list of articles and the SEO title; you can change these later.',
        blogLabel: 'Blog page',
        blogHint: "The page on which the article appears; the article's address starts with that page's address.",
        blogPlaceholder: 'Choose a blog page',
        blogRequired: 'Choose the blog page of the article.',
        blogInvalid: 'This page cannot hold articles: choose an ordinary page, not the home page or an article.',
        dateLabel: 'Date',
        dateHint: 'Shown with the article. The newest articles come first.',
        dateRequired: 'Give the article a date.',
        submit: 'Create article',
        submitting: 'Working…',
    },
};

/** The texts of the blog: the list of articles and the new-article form. */
export const BLOG_TEXT = localized({ nl, en });
