import { describe, expect, it } from 'vitest';
import { acceptAttribute, maxUploadBytes } from './media-rules';
import { MEDIA_TEXT } from './media-text';
import { uploadKind, validateUpload } from './validate-upload';

const MB = 1024 * 1024;

const file = (name: string, type: string, size = 1000) => ({ name, type, size });

describe('validateUpload', () => {
    it('accepts JPEG, PNG and WebP images up to 20 MB', () => {
        expect(validateUpload(file('foto.jpg', 'image/jpeg', 20 * MB))).toBeNull();
        expect(validateUpload(file('logo.png', 'image/png'))).toBeNull();
        expect(validateUpload(file('hero.webp', 'image/webp'))).toBeNull();
    });

    it('accepts MP4 and WebM videos up to 100 MB', () => {
        expect(validateUpload(file('clip.mp4', 'video/mp4', 100 * MB))).toBeNull();
        expect(validateUpload(file('clip.webm', 'video/webm', 50 * MB))).toBeNull();
    });

    it('refuses an image over 20 MB, even though a video of that size would pass', () => {
        expect(validateUpload(file('groot.jpg', 'image/jpeg', 20 * MB + 1))).toBe(
            MEDIA_TEXT.upload.errors.tooLarge.image('groot.jpg'),
        );
        expect(validateUpload(file('groot.jpg', 'image/jpeg', 20 * MB + 1))).toContain('20 MB');
    });

    it('refuses a video over 100 MB', () => {
        expect(validateUpload(file('lang.mp4', 'video/mp4', 100 * MB + 1))).toBe(
            MEDIA_TEXT.upload.errors.tooLarge.video('lang.mp4'),
        );
    });

    it('refuses other types with a Dutch message naming the file', () => {
        expect(validateUpload(file('anim.gif', 'image/gif'))).toBe(MEDIA_TEXT.upload.errors.unsupported('anim.gif'));
        expect(validateUpload(file('offerte.pdf', 'application/pdf'))).toContain('offerte.pdf');
        expect(validateUpload(file('film.mov', 'video/quicktime'))).toContain('wordt niet ondersteund');
    });

    it('does not let a familiar extension rescue a refused type', () => {
        expect(validateUpload(file('stiekem.jpg', 'image/gif'))).toBe(
            MEDIA_TEXT.upload.errors.unsupported('stiekem.jpg'),
        );
    });

    it('falls back to the extension when the browser sends no type', () => {
        expect(validateUpload(file('CLIP.WEBM', ''))).toBeNull();
        expect(validateUpload(file('zonder-extensie', ''))).toBe(
            MEDIA_TEXT.upload.errors.unsupported('zonder-extensie'),
        );
    });

    it('refuses an empty file', () => {
        expect(validateUpload(file('leeg.png', 'image/png', 0))).toBe(MEDIA_TEXT.upload.errors.empty('leeg.png'));
    });

    it('refuses the other kind when the caller asks for one kind', () => {
        expect(validateUpload(file('clip.mp4', 'video/mp4'), 'image')).toBe(
            MEDIA_TEXT.upload.errors.wrongKind.image('clip.mp4'),
        );
        expect(validateUpload(file('foto.jpg', 'image/jpeg'), 'video')).toBe(
            MEDIA_TEXT.upload.errors.wrongKind.video('foto.jpg'),
        );
        expect(validateUpload(file('foto.jpg', 'image/jpeg'), 'image')).toBeNull();
    });
});

describe('uploadKind', () => {
    it('is the kind by content type, else by extension', () => {
        expect(uploadKind(file('a.bin', 'image/png'))).toBe('image');
        expect(uploadKind(file('a.MP4', ''))).toBe('video');
        expect(uploadKind(file('a.txt', ''))).toBeUndefined();
    });
});

describe('upload rules', () => {
    it('counts megabytes as the Admin API does', () => {
        expect(maxUploadBytes('image')).toBe(20 * MB);
        expect(maxUploadBytes('video')).toBe(100 * MB);
    });

    it('lists the accepted types for the file input, per kind', () => {
        expect(acceptAttribute('image')).toBe('image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp');
        expect(acceptAttribute('video')).toBe('video/mp4,video/webm,.mp4,.webm');
        expect(acceptAttribute()).toContain('video/webm');
        expect(acceptAttribute()).toContain('.jpeg');
    });
});
