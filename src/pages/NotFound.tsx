import { Link } from 'react-router';

export const NotFound = () => (
    <div className="page empty">
        <title>Not found – Cinema</title>
        <h1>This screen is dark</h1>
        <p>There is no such page, or the session is no longer in the playbill.</p>
        <Link to="/" className="button">
            Open the playbill
        </Link>
    </div>
);
