import { ImgHTMLAttributes } from 'react';
import masterLogo from '../../img/master_logo.svg'; // Adjust relative path to resources/img/master_logo.svg

export default function AppLogoIcon(props: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src={masterLogo}
            alt="Mindful University Logo"
            {...props}
        />
    );
}
