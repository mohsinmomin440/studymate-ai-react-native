import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Loading from '@/components/ui/Loading';

// Shows loading or an error for a query. Shows its children when the data is ready.
export default function QueryState({ query, children }) {
  if (query.data) return children;
  if (query.isPending) return <Loading />;
  return (
    <>
      <ErrorText error={query.error} />
      <Button title="Try again" type="plain" onPress={() => query.refetch()} />
    </>
  );
}
