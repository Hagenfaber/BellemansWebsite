import { Button } from '@brickhouse/ui/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@brickhouse/ui/ui/card';
import { Link } from '@tanstack/react-router';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useLanguagesQuery } from '@/features/languages/api';
import { LanguageStatusBadges, TranslationProgressBar } from '@/features/languages/components';
import { useAuth } from '@/lib/auth/use-auth';
import { DASHBOARD_TEXT } from '../utils/dashboard-text';

/** Every language with its translation progress; content admins get a way to manage them. */
export const LanguagesOverviewCard = () => {
    const { data: languages, error, isPending, refetch } = useLanguagesQuery();
    const { can } = useAuth();
    const text = DASHBOARD_TEXT.languages;

    return (
        <Card>
            <CardHeader>
                <CardTitle asChild>
                    <h2>{text.heading}</h2>
                </CardTitle>
                <CardDescription>{text.description}</CardDescription>
            </CardHeader>
            <CardContent>
                {isPending && <LoadingBlock rows={2} />}
                {error && <QueryErrorMessage error={error} message={text.loadFailed} onRetry={refetch} />}
                <ul className="space-y-4">
                    {(languages ?? []).map((language) => (
                        <li key={language.code} className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-medium text-primary">{language.name}</h3>
                                <code className="text-xs text-muted-foreground">{language.code}</code>
                                <LanguageStatusBadges language={language} />
                            </div>
                            <TranslationProgressBar language={language} />
                        </li>
                    ))}
                </ul>
            </CardContent>
            {can('manageLanguages') && (
                <CardFooter>
                    <Button asChild variant="outline" size="sm">
                        <Link to="/languages">{text.manage}</Link>
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
};
