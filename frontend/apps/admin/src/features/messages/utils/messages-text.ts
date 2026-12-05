import { localized } from '@/lib/i18n';

const plural = (count: number, one: string, many: string): string => (count === 1 ? one : many);

const nl = {
    heading: 'Berichten',
    intro: 'Berichten die bezoekers via het contactformulier van de website sturen, worden hier bewaard en per e-mail doorgestuurd. Lukt het mailen niet, dan zie je hier waarom en kun je het bericht opnieuw versturen.',
    retention: (days: number) => `Berichten worden na ${days} ${plural(days, 'dag', 'dagen')} automatisch verwijderd.`,
    loadFailed: 'De berichten konden niet geladen worden.',
    /** The other filters are named after their status. */
    filter: {
        label: 'Berichten filteren op status',
        all: 'Alle',
    },
    status: {
        pending: 'In wachtrij',
        sent: 'Verzonden',
        failed: 'Mislukt',
    },
    empty: {
        all: 'Er zijn nog geen berichten.',
        failed: 'Er zijn geen mislukte berichten.',
        pending: 'Er staan geen berichten in de wachtrij.',
        sent: 'Er zijn nog geen verzonden berichten.',
    },
    table: {
        caption: 'Berichten van het contactformulier, nieuwste eerst',
        receivedAt: 'Ontvangen',
        name: 'Naam',
        email: 'E-mailadres',
        status: 'Status',
        attempts: 'Pogingen',
        delivery: 'Verzending',
        open: (name: string) => `Bericht van ${name} openen`,
    },
    pagination: {
        label: 'Paginering van de berichten',
        previous: 'Vorige',
        next: 'Volgende',
        range: (from: number, to: number, total: number) => `${from}–${to} van ${total}`,
        empty: '0 van 0',
    },
    timing: {
        sentAt: (dateTime: string) => `Verzonden op ${dateTime}`,
        soon: 'Wordt zo meteen verstuurd',
        nextAt: (time: string) => `Volgende poging om ${time}`,
        nextOn: (dateTime: string) => `Volgende poging op ${dateTime}`,
        noMore: 'Geen nieuwe poging',
        unknown: '—',
    },
    explanation: {
        sent: (dateTime: string) => `Het bericht is op ${dateTime} per e-mail doorgestuurd.`,
        sentNoTime: 'Het bericht is per e-mail doorgestuurd.',
        queued: 'Het bericht wacht op verzending.',
        retrying: (attempts: number) =>
            `Versturen is ${attempts} keer mislukt door een tijdelijke fout. Het systeem probeert het automatisch opnieuw.`,
        failedPermanent:
            'Versturen is mislukt door een fout die niet vanzelf overgaat. Een instelling moet aangepast worden (bv. de EmailJS-sleutel); opnieuw versturen helpt pas daarna.',
        failedTransient: (attempts: number) =>
            `Versturen is ${attempts} keer mislukt door een tijdelijke fout, en het systeem heeft het opgegeven. Controleer of EmailJS werkt en verstuur het bericht dan opnieuw.`,
    },
    autoReplyExplanation: {
        sent: (dateTime: string) => `Het automatische antwoord is op ${dateTime} naar de bezoeker gestuurd.`,
        sentNoTime: 'Het automatische antwoord is naar de bezoeker gestuurd.',
        queued: 'Het automatische antwoord wacht op verzending.',
        retrying: (attempts: number) =>
            `Het automatische antwoord versturen is ${attempts} keer mislukt door een tijdelijke fout. Het systeem probeert het automatisch opnieuw.`,
        failedPermanent:
            'Het automatische antwoord kon niet verstuurd worden door een fout die niet vanzelf overgaat, bv. een sjabloon dat intussen uitgeschakeld of verwijderd is. Opnieuw versturen helpt pas nadat dat opgelost is.',
        failedTransient: (attempts: number) =>
            `Het automatische antwoord versturen is ${attempts} keer mislukt door een tijdelijke fout, en het systeem heeft het opgegeven. Verstuur het later opnieuw.`,
    },
    autoReply: {
        heading: 'Automatisch antwoord',
        none: 'Geen automatisch antwoord',
        noneExplanation:
            'Deze bezoeker krijgt geen automatisch antwoord: toen het bericht binnenkwam, was er geen ingeschakeld sjabloon voor de taal van de bezoeker.',
        indicator: (status: string) => `Automatisch antwoord: ${status}`,
    },
    detail: {
        title: (name: string) => `Bericht van ${name}`,
        fallbackTitle: 'Bericht',
        receivedAt: (dateTime: string) => `Ontvangen op ${dateTime}`,
        status: 'Status',
        notification: 'Melding aan jou',
        lastError: 'Laatste fout',
        message: 'Bericht',
        contact: 'Gegevens',
        name: 'Naam',
        email: 'E-mailadres',
        phone: 'Telefoon',
        language: 'Taal',
        pagePath: 'Verstuurd vanaf',
        received: 'Ontvangen',
        none: '—',
        loadFailed: 'Het bericht kon niet geladen worden.',
        notFound: 'Dit bericht bestaat niet (meer).',
    },
    attempts: {
        heading: 'Pogingen',
        caption: 'Elke poging om het bericht of het automatische antwoord te mailen, nieuwste eerst',
        empty: 'Er is nog geen poging gedaan.',
        at: 'Tijdstip',
        kind: 'E-mail',
        kinds: {
            notification: 'Melding',
            autoReply: 'Automatisch antwoord',
        },
        statusCode: 'HTTP-status',
        result: 'Resultaat',
        errorKind: 'Soort fout',
        response: 'Antwoord e-maildienst',
        duration: 'Duur',
        noResponse: 'Geen antwoord',
        noResponseText: '—',
        success: 'Gelukt',
        failure: 'Mislukt',
        errorKinds: {
            none: '—',
            transient: 'Tijdelijk',
            permanent: 'Blijvend',
        },
        milliseconds: (ms: number) => `${ms} ms`,
        showMore: 'Volledig tonen',
        showLess: 'Minder tonen',
    },
    retry: {
        action: 'Opnieuw versturen',
        pending: 'Bezig…',
        done: 'Het bericht wordt opnieuw verstuurd.',
    },
    remove: {
        action: 'Verwijderen',
        title: 'Bericht verwijderen?',
        description: (name: string) =>
            `Het bericht van ${name} en alle pogingen om het te mailen worden verwijderd. Dit kan niet ongedaan gemaakt worden.`,
        confirm: 'Verwijderen',
        pending: 'Verwijderen…',
        done: 'Het bericht is verwijderd.',
    },
    alert: {
        failed: (count: number) =>
            plural(count, '1 bericht kon niet verzonden worden', `${count} berichten konden niet verzonden worden`),
        hint: 'Bekijk wat er misging en verstuur ze opnieuw.',
        pending: (count: number) =>
            plural(count, '1 bericht wacht nog op verzending.', `${count} berichten wachten nog op verzending.`),
        view: 'Berichten bekijken',
    },
};

/** "once" or "3 times", for how often sending failed. */
const times = (count: number): string => plural(count, 'once', `${count} times`);

const en: typeof nl = {
    heading: 'Messages',
    intro: 'Messages that visitors send through the contact form on the website are stored here and forwarded by email. If sending fails, you can see why here and send the message again.',
    retention: (days: number) => `Messages are deleted automatically after ${days} ${plural(days, 'day', 'days')}.`,
    loadFailed: 'The messages could not be loaded.',
    filter: {
        label: 'Filter messages by status',
        all: 'All',
    },
    status: {
        pending: 'Queued',
        sent: 'Sent',
        failed: 'Failed',
    },
    empty: {
        all: 'There are no messages yet.',
        failed: 'There are no failed messages.',
        pending: 'There are no messages in the queue.',
        sent: 'There are no sent messages yet.',
    },
    table: {
        caption: 'Messages from the contact form, newest first',
        receivedAt: 'Received',
        name: 'Name',
        email: 'Email address',
        status: 'Status',
        attempts: 'Attempts',
        delivery: 'Delivery',
        open: (name: string) => `Open message from ${name}`,
    },
    pagination: {
        label: 'Message pages',
        previous: 'Previous',
        next: 'Next',
        range: (from: number, to: number, total: number) => `${from}–${to} of ${total}`,
        empty: '0 of 0',
    },
    timing: {
        sentAt: (dateTime: string) => `Sent on ${dateTime}`,
        soon: 'Will be sent shortly',
        nextAt: (time: string) => `Next attempt at ${time}`,
        nextOn: (dateTime: string) => `Next attempt on ${dateTime}`,
        noMore: 'No further attempts',
        unknown: '—',
    },
    explanation: {
        sent: (dateTime: string) => `The message was forwarded by email on ${dateTime}.`,
        sentNoTime: 'The message was forwarded by email.',
        queued: 'The message is waiting to be forwarded by email.',
        retrying: (attempts: number) =>
            `Sending failed ${times(attempts)} because of a temporary error. The system will try again automatically.`,
        failedPermanent:
            'Sending failed because of an error that will not go away by itself. A setting needs to be changed (e.g. the EmailJS key); sending again only helps after that.',
        failedTransient: (attempts: number) =>
            `Sending failed ${times(attempts)} because of a temporary error, and the system has given up. Check that EmailJS is working, then send the message again.`,
    },
    autoReplyExplanation: {
        sent: (dateTime: string) => `The automatic reply was sent to the visitor on ${dateTime}.`,
        sentNoTime: 'The automatic reply was sent to the visitor.',
        queued: 'The automatic reply is waiting to be sent.',
        retrying: (attempts: number) =>
            `Sending the automatic reply failed ${times(attempts)} because of a temporary error. The system will try again automatically.`,
        failedPermanent:
            'The automatic reply could not be sent because of an error that will not go away by itself, e.g. a template that has since been disabled or deleted. Sending again only helps after that is fixed.',
        failedTransient: (attempts: number) =>
            `Sending the automatic reply failed ${times(attempts)} because of a temporary error, and the system has given up. Send it again later.`,
    },
    autoReply: {
        heading: 'Automatic reply',
        none: 'No automatic reply',
        noneExplanation:
            "This visitor gets no automatic reply: when the message arrived, there was no enabled template for the visitor's language.",
        indicator: (status: string) => `Automatic reply: ${status}`,
    },
    detail: {
        title: (name: string) => `Message from ${name}`,
        fallbackTitle: 'Message',
        receivedAt: (dateTime: string) => `Received on ${dateTime}`,
        status: 'Status',
        notification: 'Notification to you',
        lastError: 'Last error',
        message: 'Message',
        contact: 'Contact details',
        name: 'Name',
        email: 'Email address',
        phone: 'Phone',
        language: 'Language',
        pagePath: 'Sent from',
        received: 'Received',
        none: '—',
        loadFailed: 'The message could not be loaded.',
        notFound: 'This message does not exist (any more).',
    },
    attempts: {
        heading: 'Attempts',
        caption: 'Every attempt to email the message or the automatic reply, newest first',
        empty: 'No attempt has been made yet.',
        at: 'Time',
        kind: 'Email',
        kinds: {
            notification: 'Notification',
            autoReply: 'Automatic reply',
        },
        statusCode: 'HTTP status',
        result: 'Result',
        errorKind: 'Type of error',
        response: 'Email service response',
        duration: 'Duration',
        noResponse: 'No response',
        noResponseText: '—',
        success: 'Succeeded',
        failure: 'Failed',
        errorKinds: {
            none: '—',
            transient: 'Temporary',
            permanent: 'Permanent',
        },
        milliseconds: (ms: number) => `${ms} ms`,
        showMore: 'Show all',
        showLess: 'Show less',
    },
    retry: {
        action: 'Send again',
        pending: 'Working…',
        done: 'The message is being sent again.',
    },
    remove: {
        action: 'Delete',
        title: 'Delete message?',
        description: (name: string) =>
            `The message from ${name} and every attempt to email it will be deleted. This cannot be undone.`,
        confirm: 'Delete',
        pending: 'Deleting…',
        done: 'The message has been deleted.',
    },
    alert: {
        failed: (count: number) => plural(count, '1 message could not be sent', `${count} messages could not be sent`),
        hint: 'See what went wrong and send them again.',
        pending: (count: number) =>
            plural(count, '1 message is still waiting to be sent.', `${count} messages are still waiting to be sent.`),
        view: 'View messages',
    },
};

/** The texts of the contact messages ("Berichten"). */
export const MESSAGES_TEXT = localized({ nl, en });
