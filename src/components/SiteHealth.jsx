import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Accordion } from './Navigation.jsx';

const STATES = ['critical', 'recommended', 'good'];

/**
 * The Site Health screen: an overall mark and the results of your own checks, the urgent ones first.
 * @param {{id, title, badge, state, description, actions}[]} props.checks - Results; `state` is `critical`, `recommended` or `good`
 */
export function SiteHealth({ checks, className, ...rest }) {
  const t = useStrings();
  const groups = Object.fromEntries(STATES.map((state) => [state, checks.filter((check) => check.state === state)]));
  // A critical result weighs as much as two recommendations.
  const weight = (check) => (check.state === 'critical' ? 2 : 1);
  const total = checks.reduce((sum, check) => sum + weight(check), 0);
  const passed = groups.good.length;
  const score = total ? passed / total : 1;
  const good = !groups.critical.length && score >= 0.8;
  const list = (items) => (
    <Accordion
      multiple
      items={items.map((check) => ({
        id: check.id,
        title: (
          <span className="cl-health-check">
            {check.title}
            {check.badge && <span>{check.badge}</span>}
          </span>
        ),
        content: (
          <>
            {check.description}
            {check.actions && <div className="cl-health-actions">{check.actions}</div>}
          </>
        ),
      }))}
    />
  );
  return (
    <div className={cx('cl-health', className)} {...rest}>
      <div className={cx('cl-health-mark', good && 'is-good')}>
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="15.5" />
          <circle cx="18" cy="18" r="15.5" pathLength="100" strokeDasharray={`${Math.round(score * 100)} 100`} />
        </svg>
        <strong>{good ? t.healthGood : t.healthPoor}</strong>
      </div>
      {groups.critical.length > 0 && (
        <section>
          <h2>{t.criticalIssues(groups.critical.length)}</h2>
          {list(groups.critical)}
        </section>
      )}
      {groups.recommended.length > 0 && (
        <section>
          <h2>{t.recommendedIssues(groups.recommended.length)}</h2>
          {list(groups.recommended)}
        </section>
      )}
      {passed > 0 && (
        <details open={passed === checks.length || undefined}>
          <summary>{t.passedChecks(passed)}</summary>
          {list(groups.good)}
        </details>
      )}
    </div>
  );
}
