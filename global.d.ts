type TChildren = {
  children: React.ReactNode;
};

// Sets the loading flag of one named action, e.g. setLoading('footfall', true)
type TSetActionLoading = (action: string, value: boolean) => void;

type TLoadingProps = {
  setLoading?: TSetActionLoading;
};
