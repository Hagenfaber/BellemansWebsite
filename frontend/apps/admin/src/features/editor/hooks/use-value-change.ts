import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import type { ValuesPath } from '../types';

/** One undo step per field and language while typing: the key the history coalesces edits on. */
const coalesceKeyOf = (path: ValuesPath, field: string, language: string): string =>
    [path.sectionId ?? 'globals', path.item?.listField ?? '', path.item?.itemId ?? '', field, language].join('|');

/** The change handler of one field's control in one language. */
export const useValueChange = (field: FieldDefinition, path: ValuesPath, language: string) => {
    const { dispatch } = useEditorContext();
    return (value: unknown) =>
        dispatch({ type: 'setValue', path, field, language, value }, coalesceKeyOf(path, field.name, language));
};
