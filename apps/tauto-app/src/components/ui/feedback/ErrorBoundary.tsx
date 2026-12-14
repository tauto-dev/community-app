/**
 * Error Boundary Component
 * Catches and displays React errors
 */

'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { Container, Title, Text, Button, Stack, Paper } from '@mantine/core';
import { HiOutlineExclamationCircle } from 'react-icons/hi';
import { clientLogger } from '@/lib/logger/client';
import { shouldReportClientBoundaryError } from '@/lib/utils/errors';
import { ErrorDetails } from './ErrorDetails';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (!shouldReportClientBoundaryError(error)) return;

    clientLogger.error('component error caught', {
      error: error.message,
      componentStack: errorInfo.componentStack || undefined,
    });
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Container size="sm" className="py-20">
          <Paper p="xl" radius="md" withBorder className="bg-surface">
            <Stack align="center" gap="lg">
              <HiOutlineExclamationCircle size={48} className="text-content-muted" aria-hidden="true" />

              <Stack align="center" gap="xs">
                <Title order={2} className="text-content-primary">
                  Something went wrong
                </Title>
                <Text c="dimmed" ta="center">
                  This section could not be displayed. Try again — if the problem persists,
                  refresh the page.
                </Text>
              </Stack>

              <ErrorDetails error={this.state.error} />

              <Button onClick={this.handleReset} variant="filled" color="violet" size="md">
                Try again
              </Button>
            </Stack>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}
