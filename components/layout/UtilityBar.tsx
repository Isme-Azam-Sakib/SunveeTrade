import { company } from "@/content/site";

import { SocialLinks } from "./SocialLinks";
import styles from "./Nav.module.css";

export function UtilityBar() {
  return (
    <div className={styles.utility}>
      <div className="wrap">
        <div className={styles.contact}>
          <SocialLinks className={styles.social} />
          <a href={company.phoneHref}>{company.phone}</a>
          <a href={`mailto:${company.email}`}>{company.email}</a>
        </div>
      </div>
    </div>
  );
}
