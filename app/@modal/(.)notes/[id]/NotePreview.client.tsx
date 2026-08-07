'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import Modal from '@/components/Modal/Modal';
import { fetchNoteById } from '@/lib/api';

import css from './NotePreview.module.css';

type Props = {
  id: string;
};

const NotePreviewClient = ({ id }: Props) => {
  const router = useRouter();

  const {
    data: noteItem,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['note', id],
    queryFn: () => fetchNoteById(id),
    refetchOnMount: false,
  });

  const handleClose = () => {
    router.back();
  };

  if (isLoading) {
    return <p>Loading, please wait...</p>;
  }

  if (error || !noteItem) {
    return <p>Something went wrong.</p>;
  }

  return (
    <Modal onClose={handleClose}>
      <div className={css.container}>
        <div className={css.item}>
          <div className={css.header}>
            <h2>{noteItem.title}</h2>
          </div>

          <p className={css.tag}>{noteItem.tag}</p>

          <p className={css.content}>
            {noteItem.content}
          </p>

          <p className={css.date}>
            {noteItem.createdAt}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className={css.backBtn}
        >
          Back
        </button>
      </div>
    </Modal>
  );
};

export default NotePreviewClient;