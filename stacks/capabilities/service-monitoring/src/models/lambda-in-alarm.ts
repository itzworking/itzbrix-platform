export interface LambdaInAlarm {
  functionName: string;
  functionDescription: string;
  lambdaUrl: string;
  metricName: string;
  sum: number;
  datapointsTimestamp: Date;
  logGroupName: string;
  logGroupUrl: string;
  errorLogs: {
    logsUrl: string;
    message: string;
    date: Date | undefined;
    json: boolean;
  }[];
  hasMoreLogs: boolean;
}
