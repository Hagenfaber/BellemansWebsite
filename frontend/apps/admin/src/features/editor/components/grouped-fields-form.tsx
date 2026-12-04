import { Tabs, TabsContent, TabsList, TabsTrigger } from '@brickhouse/ui/ui/tabs';
import type { FieldDefinition } from '@/features/content-model/types';
import { groupLabel } from '@/features/content-model/utils';
import { useEditorContext } from '../context/editor-context';
import type { Values, ValuesPath } from '../types';
import { tabGroups } from '../utils/field-tabs';
import { fieldPath, issuesAt } from '../utils/issue-paths';
import { FieldsForm } from './fields-form';

type GroupedFieldsFormProps = {
    fields: readonly FieldDefinition[];
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

/** A form split into tabs by the schema's `group`; a tab with findings is marked. One group: no tabs. */
export const GroupedFieldsForm = (props: GroupedFieldsFormProps) => {
    const { issues } = useEditorContext();
    const tabs = tabGroups(props.fields);
    if (tabs.length < 2) {
        return <FieldsForm {...props} />;
    }

    const flagged = (fields: readonly FieldDefinition[]) =>
        fields.some((field) => issuesAt(issues, fieldPath(props.issuePath, field.name)).length > 0);

    return (
        <Tabs defaultValue={tabs[0]?.group}>
            <TabsList>
                {tabs.map((tab) => (
                    <TabsTrigger key={tab.group} value={tab.group}>
                        {groupLabel(tab.group)}
                        {flagged(tab.fields) && (
                            <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
                        )}
                    </TabsTrigger>
                ))}
            </TabsList>
            {tabs.map((tab) => (
                <TabsContent key={tab.group} value={tab.group} className="pt-2">
                    <FieldsForm {...props} fields={tab.fields} />
                </TabsContent>
            ))}
        </Tabs>
    );
};
