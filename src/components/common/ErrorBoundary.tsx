import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { Refresh } from '@mui/icons-material';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            bgcolor: '#f8fafc',
          }}
        >
          <Paper
            sx={{
              p: 4,
              maxWidth: 500,
              textAlign: 'center',
              borderRadius: 3,
              boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            }}
          >
            <Typography
              variant="h4"
              color="error"
              gutterBottom
              sx={{ fontWeight: 700 }}
            >
              حدث خطأ غير متوقع
            </Typography>

            <Typography variant="body1" color="text.secondary" paragraph>
              عذراً، حدث خطأ في التطبيق. يمكنك المحاولة مرة أخرى أو التواصل مع
              الدعم الفني.
            </Typography>

            {this.state.error && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  bgcolor: '#fee',
                  borderRadius: 2,
                  textAlign: 'right',
                  direction: 'ltr',
                }}
              >
                <Typography variant="caption" color="error">
                  {this.state.error.toString()}
                </Typography>
              </Box>
            )}

            <Box
              sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}
            >
              <Button
                variant="contained"
                startIcon={<Refresh />}
                onClick={this.handleRetry}
                sx={{
                  bgcolor: '#3b82f6',
                  '&:hover': {
                    bgcolor: '#2563eb',
                  },
                }}
              >
                إعادة المحاولة
              </Button>

              <Button
                variant="outlined"
                onClick={() => (window.location.href = '/')}
              >
                الرجوع للرئيسية
              </Button>
            </Box>

            <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #e2e8f0' }}>
              <Typography variant="caption" color="text.secondary">
                للدعم الفني: 050 123 4567
              </Typography>
            </Box>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
