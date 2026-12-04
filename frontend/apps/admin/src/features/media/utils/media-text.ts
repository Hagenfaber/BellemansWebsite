import { localized } from '@/lib/i18n';
import { MAX_UPLOAD_MEGABYTES } from './media-rules';

const IMAGE_MB = MAX_UPLOAD_MEGABYTES.image;
const VIDEO_MB = MAX_UPLOAD_MEGABYTES.video;

const nlImageFormats = 'JPEG, PNG of WebP';
const nlVideoFormats = 'MP4 of WebM';
const nlPlaces = (count: number) => (count === 1 ? '1 plaats' : `${count} plaatsen`);

const nl = {
    heading: 'Media',
    intro: "De afbeeldingen en video's van de website. Een bestand dat ergens gebruikt wordt, kan niet verwijderd worden.",
    loadFailed: 'De media konden niet geladen worden.',
    kinds: {
        image: 'Afbeelding',
        video: 'Video',
    },
    filters: {
        searchLabel: 'Zoeken op bestandsnaam',
        searchPlaceholder: 'Zoeken op bestandsnaam…',
        kindLabel: 'Soort bestand',
        all: 'Alles',
        image: 'Afbeeldingen',
        video: "Video's",
    },
    grid: {
        label: 'Mediabestanden',
        empty: 'Er zijn nog geen mediabestanden. Upload een afbeelding of video om te beginnen.',
        noResults: 'Geen bestanden gevonden. Probeer een andere zoekterm of soort.',
        dimensions: (width: number, height: number) => `${width} × ${height}`,
        used: (count: number) => `${count}× gebruikt`,
        unused: 'Niet gebruikt',
        videoBadge: 'Video',
    },
    upload: {
        button: 'Uploaden',
        choose: 'Bestanden kiezen',
        chooseOne: 'Bestand kiezen',
        dropHere: 'Sleep bestanden hierheen of',
        dropHereOne: 'Sleep een bestand hierheen of',
        dropActive: 'Laat los om te uploaden',
        rules: {
            all: `Afbeeldingen: ${nlImageFormats} tot ${IMAGE_MB} MB. Video's: ${nlVideoFormats} tot ${VIDEO_MB} MB.`,
            image: `${nlImageFormats} tot ${IMAGE_MB} MB.`,
            video: `${nlVideoFormats} tot ${VIDEO_MB} MB.`,
        },
        listLabel: 'Uploads',
        uploading: (percent: number) => `Bezig met uploaden… ${percent}%`,
        done: 'Geüpload',
        progressLabel: (fileName: string) => `Voortgang van ${fileName}`,
        cancel: (fileName: string) => `Upload van ${fileName} annuleren`,
        dismiss: (fileName: string) => `Melding over ${fileName} sluiten`,
        clearFinished: 'Afgeronde uploads wissen',
        errors: {
            unsupported: (fileName: string) =>
                `${fileName} wordt niet ondersteund. Kies een afbeelding (${nlImageFormats}) of een video (${nlVideoFormats}).`,
            wrongKind: {
                image: (fileName: string) => `${fileName} is geen afbeelding. Kies een ${nlImageFormats}-bestand.`,
                video: (fileName: string) => `${fileName} is geen video. Kies een ${nlVideoFormats}-bestand.`,
            },
            empty: (fileName: string) => `${fileName} is leeg.`,
            tooLarge: {
                image: (fileName: string) =>
                    `${fileName} is te groot: een afbeelding mag maximaal ${IMAGE_MB} MB zijn.`,
                video: (fileName: string) => `${fileName} is te groot: een video mag maximaal ${VIDEO_MB} MB zijn.`,
            },
            rejected: 'De server weigerde dit bestand. Controleer of het een geldige afbeelding of video is.',
            tooLargeForServer: 'Dit bestand is te groot voor de server.',
            network: 'De upload werd onderbroken. Controleer je verbinding en probeer het opnieuw.',
            failed: 'Uploaden is niet gelukt.',
        },
    },
    details: {
        title: 'Mediabestand',
        summary: (kind: string, size: string) => `${kind} · ${size}`,
        loadFailed: 'Dit bestand kon niet geladen worden.',
        videoLabel: (fileName: string) => `Video ${fileName}`,
        fileNameLabel: 'Bestandsnaam',
        fileNameRequired: 'Vul een bestandsnaam in.',
        save: 'Opslaan',
        saving: 'Opslaan…',
        reset: 'Wijzigingen ongedaan maken',
        unsaved: 'Niet-opgeslagen wijzigingen',
        saved: 'De wijzigingen zijn opgeslagen.',
        discard: {
            title: 'Wijzigingen weggooien?',
            description:
                'Je wijzigingen aan dit bestand zijn nog niet opgeslagen. Als je het paneel sluit, gaan ze verloren.',
            confirm: 'Weggooien',
        },
    },
    metadata: {
        heading: 'Gegevens',
        type: 'Type',
        size: 'Grootte',
        dimensions: 'Afmetingen',
        dimensionsValue: (width: number, height: number) => `${width} × ${height} pixels`,
        created: 'Geüpload',
        createdValue: (date: string, user: string) => `${date} door ${user}`,
        url: 'URL',
        copy: 'URL kopiëren',
        copied: 'Gekopieerd',
        copyFailed: 'Kopiëren is niet gelukt',
    },
    focalPoint: {
        heading: 'Focuspunt',
        label: 'Focuspunt',
        hint: 'Klik of sleep op de afbeelding om aan te duiden wat altijd in beeld moet blijven. Met de pijltjestoetsen verschuif je het punt per 1%, met Shift erbij per 10%.',
        valueText: (x: number, y: number) => `${x}% van links, ${y}% van boven`,
    },
    crops: {
        heading: 'Uitsneden',
        description:
            'Zo verschijnt de afbeelding in andere verhoudingen. Kies een uitsnede om ze op de afbeelding te tonen.',
        show: (label: string) => `Uitsnede ${label} op de afbeelding tonen`,
    },
    alt: {
        heading: 'Alternatieve tekst',
        hint: 'Beschrijf kort wat er te zien is, voor schermlezers en zoekmachines. Laat leeg als het beeld puur decoratief is. Een pagina kan deze tekst nog overschrijven.',
        label: (languageName: string) => `Alternatieve tekst (${languageName})`,
        defaultLanguage: 'Standaardtaal',
        counter: (length: number, max: number) => `${length} / ${max} tekens`,
        tooLong: (max: number) => `De alternatieve tekst mag maximaal ${max} tekens lang zijn.`,
        languagesLoadFailed: 'De talen konden niet geladen worden.',
    },
    usages: {
        heading: 'Gebruikt op',
        none: 'Dit bestand wordt nergens gebruikt.',
        page: 'Pagina',
        globals: 'Algemene teksten',
        section: (label: string) => `sectie ${label}`,
        field: 'veld',
        document: {
            draft: 'Concept',
            published: 'Gepubliceerd',
        },
    },
    remove: {
        action: 'Verwijderen',
        inUse: (count: number) =>
            `Dit bestand wordt nog op ${nlPlaces(count)} gebruikt en kan daarom niet verwijderd worden. Haal het daar eerst weg.`,
        title: (fileName: string) => `${fileName} verwijderen?`,
        description:
            'Het bestand verdwijnt uit de mediabibliotheek en van de server. Dit kan niet ongedaan gemaakt worden.',
        confirm: 'Verwijderen',
        pending: 'Verwijderen…',
        done: (fileName: string) => `${fileName} is verwijderd.`,
        conflict: 'Dit bestand is intussen in gebruik genomen en kan niet verwijderd worden. Haal het eerst weg op:',
    },
    picker: {
        title: {
            image: 'Afbeelding kiezen',
            video: 'Video kiezen',
        },
        description: {
            image: 'Kies een afbeelding uit de mediabibliotheek of upload een nieuwe.',
            video: 'Kies een video uit de mediabibliotheek of upload een nieuwe.',
        },
        gridLabel: {
            image: 'Afbeeldingen',
            video: "Video's",
        },
        empty: {
            image: 'Er zijn nog geen afbeeldingen. Upload er hierboven een.',
            video: "Er zijn nog geen video's. Upload er hierboven een.",
        },
        selected: 'Gekozen',
    },
    preview: {
        unknown: 'Onbekend bestand',
        label: (kind: string, fileName: string) => `${kind}: ${fileName}`,
    },
};

const enImageFormats = 'JPEG, PNG or WebP';
const enVideoFormats = 'MP4 or WebM';
const enPlaces = (count: number) => (count === 1 ? '1 place' : `${count} places`);

const en: typeof nl = {
    heading: 'Media',
    intro: 'The images and videos of the website. A file that is used somewhere cannot be deleted.',
    loadFailed: 'The media could not be loaded.',
    kinds: {
        image: 'Image',
        video: 'Video',
    },
    filters: {
        searchLabel: 'Search by file name',
        searchPlaceholder: 'Search by file name…',
        kindLabel: 'File type',
        all: 'All',
        image: 'Images',
        video: 'Videos',
    },
    grid: {
        label: 'Media files',
        empty: 'There are no media files yet. Upload an image or video to get started.',
        noResults: 'No files found. Try another search term or type.',
        dimensions: (width: number, height: number) => `${width} × ${height}`,
        used: (count: number) => `Used ${count}×`,
        unused: 'Not used',
        videoBadge: 'Video',
    },
    upload: {
        button: 'Upload',
        choose: 'Choose files',
        chooseOne: 'Choose a file',
        dropHere: 'Drag files here or',
        dropHereOne: 'Drag a file here or',
        dropActive: 'Release to upload',
        rules: {
            all: `Images: ${enImageFormats} up to ${IMAGE_MB} MB. Videos: ${enVideoFormats} up to ${VIDEO_MB} MB.`,
            image: `${enImageFormats} up to ${IMAGE_MB} MB.`,
            video: `${enVideoFormats} up to ${VIDEO_MB} MB.`,
        },
        listLabel: 'Uploads',
        uploading: (percent: number) => `Uploading… ${percent}%`,
        done: 'Uploaded',
        progressLabel: (fileName: string) => `Progress of ${fileName}`,
        cancel: (fileName: string) => `Cancel the upload of ${fileName}`,
        dismiss: (fileName: string) => `Dismiss the message about ${fileName}`,
        clearFinished: 'Clear finished uploads',
        errors: {
            unsupported: (fileName: string) =>
                `${fileName} is not supported. Choose an image (${enImageFormats}) or a video (${enVideoFormats}).`,
            wrongKind: {
                image: (fileName: string) => `${fileName} is not an image. Choose a ${enImageFormats} file.`,
                video: (fileName: string) => `${fileName} is not a video. Choose an ${enVideoFormats} file.`,
            },
            empty: (fileName: string) => `${fileName} is empty.`,
            tooLarge: {
                image: (fileName: string) => `${fileName} is too large: an image may be at most ${IMAGE_MB} MB.`,
                video: (fileName: string) => `${fileName} is too large: a video may be at most ${VIDEO_MB} MB.`,
            },
            rejected: 'The server refused this file. Check that it is a valid image or video.',
            tooLargeForServer: 'This file is too large for the server.',
            network: 'The upload was interrupted. Check your connection and try again.',
            failed: 'The upload did not succeed.',
        },
    },
    details: {
        title: 'Media file',
        summary: (kind: string, size: string) => `${kind} · ${size}`,
        loadFailed: 'This file could not be loaded.',
        videoLabel: (fileName: string) => `Video ${fileName}`,
        fileNameLabel: 'File name',
        fileNameRequired: 'Enter a file name.',
        save: 'Save',
        saving: 'Saving…',
        reset: 'Undo changes',
        unsaved: 'Unsaved changes',
        saved: 'The changes have been saved.',
        discard: {
            title: 'Discard changes?',
            description:
                'Your changes to this file have not been saved yet. If you close the panel, they will be lost.',
            confirm: 'Discard',
        },
    },
    metadata: {
        heading: 'Details',
        type: 'Type',
        size: 'Size',
        dimensions: 'Dimensions',
        dimensionsValue: (width: number, height: number) => `${width} × ${height} pixels`,
        created: 'Uploaded',
        createdValue: (date: string, user: string) => `${date} by ${user}`,
        url: 'URL',
        copy: 'Copy URL',
        copied: 'Copied',
        copyFailed: 'Copying did not succeed',
    },
    focalPoint: {
        heading: 'Focal point',
        label: 'Focal point',
        hint: 'Click or drag on the image to mark what must always stay in view. The arrow keys move the point by 1%, or by 10% with Shift.',
        valueText: (x: number, y: number) => `${x}% from the left, ${y}% from the top`,
    },
    crops: {
        heading: 'Crops',
        description: 'How the image appears in other aspect ratios. Choose a crop to outline it on the image.',
        show: (label: string) => `Show the ${label} crop on the image`,
    },
    alt: {
        heading: 'Alternative text',
        hint: 'Briefly describe what can be seen, for screen readers and search engines. Leave it empty if the image is purely decorative. A page can still override this text.',
        label: (languageName: string) => `Alternative text (${languageName})`,
        defaultLanguage: 'Default language',
        counter: (length: number, max: number) => `${length} / ${max} characters`,
        tooLong: (max: number) => `The alternative text may be at most ${max} characters long.`,
        languagesLoadFailed: 'The languages could not be loaded.',
    },
    usages: {
        heading: 'Used on',
        none: 'This file is not used anywhere.',
        page: 'Page',
        globals: 'General texts',
        section: (label: string) => `section ${label}`,
        field: 'field',
        document: {
            draft: 'Draft',
            published: 'Published',
        },
    },
    remove: {
        action: 'Delete',
        inUse: (count: number) =>
            `This file is still used in ${enPlaces(count)}, so it cannot be deleted. Remove it there first.`,
        title: (fileName: string) => `Delete ${fileName}?`,
        description: 'The file disappears from the media library and from the server. This cannot be undone.',
        confirm: 'Delete',
        pending: 'Deleting…',
        done: (fileName: string) => `${fileName} has been deleted.`,
        conflict: 'This file has been put to use in the meantime and cannot be deleted. Remove it first from:',
    },
    picker: {
        title: {
            image: 'Choose an image',
            video: 'Choose a video',
        },
        description: {
            image: 'Choose an image from the media library or upload a new one.',
            video: 'Choose a video from the media library or upload a new one.',
        },
        gridLabel: {
            image: 'Images',
            video: 'Videos',
        },
        empty: {
            image: 'There are no images yet. Upload one above.',
            video: 'There are no videos yet. Upload one above.',
        },
        selected: 'Selected',
    },
    preview: {
        unknown: 'Unknown file',
        label: (kind: string, fileName: string) => `${kind}: ${fileName}`,
    },
};

/** The texts of the media library, its detail panel and the media picker. */
export const MEDIA_TEXT = localized({ nl, en });
