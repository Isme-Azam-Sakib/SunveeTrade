import { Icon } from "@/components/ui/Icon";
import { company, socialLinks } from "@/content/site";

import styles from "./SocialLinks.module.css";

/** Official WeChat mark — Flaticon brands has no WeChat glyph. */
function WeChatIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.934 1.942-6.515 1.827-1.618 4.37-2.213 6.785-1.945C18.93 4.324 14.455 2.188 8.691 2.188zm-2.49 5.027a1.03 1.03 0 1 1 0-2.06 1.03 1.03 0 0 1 0 2.06zm5.338 0a1.03 1.03 0 1 1 0-2.06 1.03 1.03 0 0 1 0 2.06z" />
      <path d="M17.338 9.992c-4.038 0-7.313 2.748-7.313 6.141 0 2.128 1.258 3.993 3.22 5.24a.525.525 0 0 1 .19.59l-.293 1.114a.314.314 0 0 0-.043.19c0 .146.116.263.26.263a.29.29 0 0 0 .15-.048l1.603-.94a.74.74 0 0 1 .622-.087 8.99 8.99 0 0 0 2.604.37c4.038 0 7.313-2.748 7.313-6.142s-3.275-6.141-7.313-6.141zm-2.287 4.177a.86.86 0 1 1 0-1.72.86.86 0 0 1 0 1.72zm4.574 0a.86.86 0 1 1 0-1.72.86.86 0 0 1 0 1.72z" />
    </svg>
  );
}

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={[styles.list, className].filter(Boolean).join(" ")}>
      {socialLinks.map((link) => {
        const external = link.href.startsWith("http");
        const isWeChat = link.id === "wechat";
        return (
          <li key={link.id}>
            <a
              href={link.href}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              aria-label={link.label}
              title={
                isWeChat ? `Open in WeChat · ${company.phone}` : link.label
              }
            >
              {link.icon === "wechat" ? (
                <WeChatIcon className={styles.icon} />
              ) : (
                <Icon name={link.icon} className={styles.icon} />
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
