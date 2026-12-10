import { Text } from 'react-native';
import InfoScreen, { Sections } from '../../components/info/InfoScreen';
import usePage from '../../hooks/use-page';

export default function Terms() {
  const state = usePage('terms');
  const { page } = state;

  return (
    <InfoScreen title="Terms and Conditions" state={state}>
      {!!page && (
        <>
          <Text className="mx-5 mt-6 text-center text-2xl font-bold text-[#111111]">{page.title}</Text>
          {!!page.intro && <Text className="mx-5 mt-4 text-sm leading-6 text-gray-700">{page.intro}</Text>}
          <Sections sections={page.sections} />
          {!!page.updatedAt && (
            <Text className="mx-5 mt-8 text-xs text-gray-400">
              Last updated: {new Date(page.updatedAt).toLocaleDateString('en-IN')}
            </Text>
          )}
        </>
      )}
    </InfoScreen>
  );
}
