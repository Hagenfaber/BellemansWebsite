import { Button } from '@brickhouse/ui/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@brickhouse/ui/ui/dialog';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { PageSummary } from '@/features/pages/types';
import { blogPageCandidates, defaultBlogPage, todayIso } from '@/features/pages/utils';
import { APP_TEXT } from '@/lib/ui-text';
import { useCreatePost } from '../hooks/use-create-post';
import { BLOG_TEXT } from '../utils/blog-text';
import { CreatePostForm } from './create-post-form';

type CreatePostDialogProps = {
    pages: readonly PageSummary[];
    defaultLanguage: string;
    /** The blog page the list is filtered on, preselected. */
    blogId?: string;
};

/** "New article": a post under a blog page (preselected when there is an obvious one), dated today. */
export const CreatePostDialog = ({ pages, defaultLanguage, blogId }: CreatePostDialogProps) => {
    const [open, setOpen] = useState(false);
    const { submit, serverErrors, clearServerErrors } = useCreatePost();
    const blogPages = blogPageCandidates(pages);
    const text = BLOG_TEXT.form;

    const changeOpen = (next: boolean) => {
        clearServerErrors();
        setOpen(next);
    };

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <Button disabled={blogPages.length === 0}>
                    <Plus aria-hidden="true" />
                    {BLOG_TEXT.create}
                </Button>
            </DialogTrigger>
            <DialogContent closeLabel={APP_TEXT.common.close}>
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>{text.description}</DialogDescription>
                </DialogHeader>
                {open && (
                    <CreatePostForm
                        pages={pages}
                        blogPages={blogPages}
                        defaultLanguage={defaultLanguage}
                        initial={{ parentId: defaultBlogPage(pages, blogId) ?? '', date: todayIso() }}
                        onSubmit={submit}
                        serverErrors={serverErrors}
                        onEdit={clearServerErrors}
                        onCancel={() => changeOpen(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
};
