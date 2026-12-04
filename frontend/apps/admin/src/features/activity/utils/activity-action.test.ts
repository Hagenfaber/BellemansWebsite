import { describe, expect, it } from 'vitest';
import { activityActor, describeActivityAction, normalizeActivityCode } from './activity-action';
import { ACTIVITY_TEXT } from './activity-text';

describe('normalizeActivityCode', () => {
    it('ignores case and the separators . - _', () => {
        for (const code of [
            'page.draftSaved',
            'PAGE.DRAFTSAVED',
            'page-draft-saved',
            'page_draft_saved',
            ' Page.Draft_Saved ',
        ]) {
            expect(normalizeActivityCode(code)).toBe('pagedraftsaved');
        }
    });
});

describe('describeActivityAction', () => {
    it('describes every code the Admin API logs today', () => {
        const backendCodes = [
            'page.created',
            'page.duplicated',
            'page.deleted',
            'page.published',
            'page.discarded',
            'page.scheduled',
            'page.unscheduled',
            'page.scheduledPublishFailed',
            'page.restored',
            'pages.reordered',
            'globals.published',
            'globals.discarded',
            'globals.restored',
            'media.uploaded',
            'media.updated',
            'media.deleted',
            'redirect.created',
            'redirect.updated',
            'redirect.deleted',
            'contact.retried',
            'contact.deleted',
        ];

        for (const code of backendCodes) {
            expect(describeActivityAction(code)).toBe(ACTIVITY_TEXT.actions[code]);
        }
    });

    it('reads as Dutch after the user name', () => {
        expect(describeActivityAction('page.published')).toBe('heeft een pagina gepubliceerd');
        expect(describeActivityAction('language.defaultChanged')).toBe('heeft de standaardtaal gewijzigd');
        expect(describeActivityAction('contact.retried')).toBe('heeft een bericht opnieuw verstuurd');
        expect(describeActivityAction('contact.deleted')).toBe('heeft een bericht verwijderd');
    });

    it('matches a code whatever its case or separators', () => {
        const published = ACTIVITY_TEXT.actions['page.published'];
        for (const code of ['PAGE.PUBLISHED', 'page-published', 'page_published', 'pagePublished']) {
            expect(describeActivityAction(code)).toBe(published);
        }
        expect(describeActivityAction('Page_Draft-Saved')).toBe(ACTIVITY_TEXT.actions['page.draftSaved']);
    });

    it('treats page.reordered and pages.reordered alike', () => {
        expect(describeActivityAction('page.reordered')).toBe(describeActivityAction('pages.reordered'));
    });

    it('falls back to a readable sentence with the raw code', () => {
        expect(describeActivityAction('page.archived')).toBe('voerde de actie “page.archived” uit');
        expect(describeActivityAction(' Something.New ')).toContain('Something.New');
    });
});

describe('activityActor', () => {
    it('is the user name as the Admin API gives it', () => {
        expect(activityActor('Jonas Vandenbroucke')).toBe('Jonas Vandenbroucke');
        expect(activityActor('  an@example.be ')).toBe('an@example.be');
    });

    it('names the seeder and the scheduler in Dutch', () => {
        expect(activityActor('seed')).toBe(ACTIVITY_TEXT.users.seed);
        expect(activityActor('Scheduler')).toBe(ACTIVITY_TEXT.users.scheduler);
    });

    it('is "Iemand" when the user is unknown', () => {
        expect(activityActor('')).toBe(ACTIVITY_TEXT.someone);
        expect(activityActor('   ')).toBe(ACTIVITY_TEXT.someone);
    });
});
