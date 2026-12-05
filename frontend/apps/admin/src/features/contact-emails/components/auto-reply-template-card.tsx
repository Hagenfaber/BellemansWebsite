import { Badge } from '@brickhouse/ui/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@brickhouse/ui/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@brickhouse/ui/ui/tabs';
import type { Language } from '@/features/languages/types';
import { SettingSwitch } from '@/features/pages/components';
import type { ContactEmailDrafts } from '../hooks/use-contact-email-drafts';
import type { ContactEmailTemplate } from '../types';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { TemplateWorkspace } from './template-workspace';

type AutoReplyTemplateCardProps = {
    templates: readonly ContactEmailTemplate[];
    languages: readonly Language[];
    drafts: ContactEmailDrafts;
    placeholders: readonly string[];
};

/**
 * "Automatisch antwoord": one tab per site language, each with its on/off switch and its own editor.
 * Unsaved edits stay per language while switching tabs; a tab with edits is marked.
 */
export const AutoReplyTemplateCard = ({ templates, languages, drafts, placeholders }: AutoReplyTemplateCardProps) => {
    const text = CONTACT_EMAILS_TEXT.autoReply;
    const nameOf = (code: string | null) =>
        languages.find((language) => language.code === code)?.name ?? code?.toUpperCase() ?? '';

    return (
        <Card>
            <CardHeader>
                <CardTitle asChild>
                    <h2 className="text-lg">{text.title}</h2>
                </CardTitle>
                <CardDescription>{text.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue={templates[0]?.languageCode ?? undefined}>
                    <TabsList aria-label={text.languages}>
                        {templates.map((template) => {
                            const enabled = drafts.draftOf(template).enabled;
                            return (
                                <TabsTrigger key={template.languageCode} value={template.languageCode ?? ''}>
                                    {nameOf(template.languageCode)}
                                    <Badge variant={enabled ? 'accent' : 'muted'}>{enabled ? text.on : text.off}</Badge>
                                    {drafts.isChanged(template) && (
                                        <>
                                            <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
                                            <span className="sr-only">{text.unsaved}</span>
                                        </>
                                    )}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>
                    {templates.map((template) => (
                        <TabsContent key={template.languageCode} value={template.languageCode ?? ''} className="pt-3">
                            <TemplateWorkspace
                                template={template}
                                drafts={drafts}
                                placeholders={placeholders}
                                controls={
                                    <SettingSwitch
                                        label={text.enabled}
                                        help={text.enabledHelp(nameOf(template.languageCode))}
                                        checked={drafts.draftOf(template).enabled}
                                        onChange={(enabled) => drafts.change(template, { enabled })}
                                    />
                                }
                            />
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    );
};
