// Entry point. Composes data hook + rendering; no business logic here.

import { PageHeader, Card, CardTitle, ContentSkeleton } from '@kirocrew/app-sdk/ui';
import { useLatestSplit } from './api';
import { SplitTable } from './SplitTable';
import './styles.css';

export default function FairSplitPage() {
  const { data, loading } = useLatestSplit();

  return (
    <>
      <PageHeader
        title="Fair Split"
        subtitle="Round-robin task assignment via Cleaver"
      />
      <div className="page-body">
        <Card>
          <CardTitle>Latest split</CardTitle>

          {loading && <ContentSkeleton />}

          {!loading && !data && (
            <div className="empty-state">
              <p className="empty-title">No split yet</p>
              <p className="empty-desc">Run the fair-split agent in chat.</p>
            </div>
          )}

          {!loading && data && <SplitTable result={data} />}
        </Card>
      </div>
    </>
  );
}
