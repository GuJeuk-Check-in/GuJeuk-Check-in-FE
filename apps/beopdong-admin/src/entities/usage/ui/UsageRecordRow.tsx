import { RecordMeta, RecordTitle } from '@center/ui/card';
import { adminTokens } from '@center/tokens';
import styled from '@emotion/styled';
import { OutlineDangerButton } from '@shared/ui/Button';
import type { UsageRecord } from '../model/types';
import { Row, Info, Time, Divider } from './usageRecordLayout';

interface UsageRecordRowProps {
  record: UsageRecord;
  onEndEarly: (record: UsageRecord) => void;
}

export const UsageRecordRow = ({ record, onEndEarly }: UsageRecordRowProps) => {
  return (
    <Row>
      <Info>
        <User>{`${record.name}· ${record.detail}`}</User>
        <Purpose>{record.purposeName}</Purpose>
      </Info>
      <Time>
        <RecordMeta>{`사용 시간 : ${record.startTime} ~ ${record.endTime}`}</RecordMeta>
        <Divider aria-hidden="true" />
        <RecordMeta>{`남은 시간 : ${record.purposeRemainTime}분`}</RecordMeta>
      </Time>
      <OutlineDangerButton
        type="button"
        onClick={() => onEndEarly(record)}
        aria-label={`${record.name} ${record.purposeName} 조기종료`}
      >
        조기종료
      </OutlineDangerButton>
    </Row>
  );
};

const User = styled.span`
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 16px;
  overflow-wrap: anywhere;
`;

const Purpose = styled(RecordTitle)`
  font-size: 24px;
`;
