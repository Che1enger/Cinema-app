import { Icon } from './Icon.tsx';

interface Props {
    icon: string;
    label: string;
    value: string;
    all: string;
    options: readonly string[];
    onChange: (value: string) => void;
}

/** Клавиша со списком. Настоящий select лежит поверх: на телефоне откроется привычный список. */
export const Pick = ({ icon, label, value, all, options, onChange }: Props) => (
    <label className={value ? 'key pick is-on' : 'key pick'}>
        <Icon name={icon} />
        <span>{value || all}</span>
        <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
            <option value="">{all}</option>
            {options.map(name => (
                <option key={name}>{name}</option>
            ))}
        </select>
    </label>
);
