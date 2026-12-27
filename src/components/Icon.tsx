import icons from '../assets/icons.svg';

export const Icon = ({ name }: { name: string }) => (
    <svg className="icon" aria-hidden="true">
        <use href={`${icons}#${name}`} />
    </svg>
);
