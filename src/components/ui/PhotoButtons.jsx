import Camera from 'lucide-react-native/icons/camera';
import Images from 'lucide-react-native/icons/images';
import Button from '@/components/ui/Button';
import { choosePhoto, takePhoto } from '@/lib/photo';

// Take a photo or choose one. read is a mutation that gets a function which opens the camera
// or the gallery, so a refused permission is shown like any other error.
export default function PhotoButtons({ read }) {
  return (
    <>
      <Button
        title={read.isPending ? 'Reading the photo' : 'Take a photo'}
        icon={Camera}
        onPress={() => read.mutate(takePhoto)}
        loading={read.isPending}
      />
      <Button
        title="Choose from gallery"
        type="plain"
        icon={Images}
        onPress={() => read.mutate(choosePhoto)}
        disabled={read.isPending}
      />
    </>
  );
}
