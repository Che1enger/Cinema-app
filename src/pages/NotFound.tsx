import { Link } from 'react-router';
import { Screen } from '../components/Screen.tsx';

export const NotFound = () => (
    <div className="page empty is-dark">
        <title>Not found – Cinema</title>
        <Screen />
        <h1>This screen is dark</h1>
        <p>There is no such page, or the session is no longer in the playbill.</p>
        <Link to="/" className="button">
            Open the playbill
        </Link>
    </div>
);
